const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID?.trim();

const REDIRECT_URI = (
  import.meta.env.VITE_SPOTIFY_REDIRECT_URI ||
  "https://artilic.vercel.app/callback"
).trim();

const SCOPES = [
  "user-read-playback-state",
  "user-read-currently-playing",
  "user-modify-playback-state",
].join(" ");

const TOKEN_KEY = "artilic_spotify_token";
const VERIFIER_KEY = "artilic_spotify_verifier";
const STATE_KEY = "artilic_spotify_state";

function randomString(length = 64) {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  const values = crypto.getRandomValues(
    new Uint8Array(length)
  );

  return Array.from(
    values,
    (value) => characters[value % characters.length]
  ).join("");
}

async function generateChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);

  const digest = await crypto.subtle.digest(
    "SHA-256",
    data
  );

  return btoa(
    String.fromCharCode(...new Uint8Array(digest))
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function saveToken(data, existingRefreshToken = null) {
  const token = {
    access_token: data.access_token,
    refresh_token:
      data.refresh_token || existingRefreshToken,
    expires_at:
      Date.now() + data.expires_in * 1000,
  };

  localStorage.setItem(
    TOKEN_KEY,
    JSON.stringify(token)
  );

  return token;
}

export function hasSpotifySession() {
  return Boolean(
    localStorage.getItem(TOKEN_KEY)
  );
}

export async function connectSpotify() {
  if (!CLIENT_ID) {
    throw new Error(
      "Spotify Client ID is missing. Check your .env.local file."
    );
  }

  const verifier = randomString(64);
  const state = randomString(32);
  const challenge = await generateChallenge(verifier);

  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    state,
    code_challenge_method: "S256",
    code_challenge: challenge,
  });
  console.log("Spotify redirect URI:", params.get("redirect_uri"));
  console.log("Spotify client ID:", params.get("client_id"));
  console.log("Spotify authorization URL:", 
    `https://accounts.spotify.com/authorize?${params.toString()}`
    );

  window.location.assign(
    `https://accounts.spotify.com/authorize?${params.toString()}`
  );
}

export async function completeSpotifyCallback() {
  const params = new URLSearchParams(
    window.location.search
  );

  const code = params.get("code");
  const returnedState = params.get("state");
  const error = params.get("error");

  if (error) {
    throw new Error(
      error === "access_denied"
        ? "Spotify authorization was declined."
        : `Spotify authorization failed: ${error}`
    );
  }

  if (!code) {
    return false;
  }

  const savedState = sessionStorage.getItem(STATE_KEY);
  const verifier = sessionStorage.getItem(VERIFIER_KEY);

  if (!savedState || returnedState !== savedState) {
    throw new Error(
      "Spotify security check failed. Please connect again."
    );
  }

  if (!verifier) {
    throw new Error(
      "Spotify login session expired. Please connect again."
    );
  }

  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: "authorization_code",
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
  });

  const response = await fetch(
    "https://accounts.spotify.com/api/token",
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },
      body,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error_description ||
        "Could not exchange Spotify authorization code."
    );
  }

  saveToken(data);

  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);

  window.history.replaceState(
    {},
    document.title,
    "/"
  );

  return true;
}

async function refreshSpotifyToken(token) {
  if (!token.refresh_token) {
    localStorage.removeItem(TOKEN_KEY);
    throw new Error(
      "Spotify session expired. Please connect again."
    );
  }

  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: "refresh_token",
    refresh_token: token.refresh_token,
  });

  const response = await fetch(
    "https://accounts.spotify.com/api/token",
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },
      body,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    localStorage.removeItem(TOKEN_KEY);
    throw new Error(
      data.error_description ||
        "Spotify token refresh failed. Please reconnect."
    );
  }

  return saveToken(data, token.refresh_token);
}

export async function getSpotifyAccessToken() {
  const saved = localStorage.getItem(TOKEN_KEY);

  if (!saved) {
    throw new Error("Spotify is not connected.");
  }

  let token;

  try {
    token = JSON.parse(saved);
  } catch {
    localStorage.removeItem(TOKEN_KEY);
    throw new Error("Invalid Spotify session. Please reconnect.");
  }

  if (
    token.access_token &&
    token.expires_at > Date.now() + 60_000
  ) {
    return token.access_token;
  }

  const refreshed = await refreshSpotifyToken(token);

  return refreshed.access_token;
}

export async function getSpotifyPlayback() {
  const accessToken = await getSpotifyAccessToken();

  const response = await fetch(
    "https://api.spotify.com/v1/me/player",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (response.status === 204) {
    return null;
  }

  if (response.status === 401) {
    localStorage.removeItem(TOKEN_KEY);
    throw new Error(
      "Spotify session expired. Please reconnect."
    );
  }

  if (response.status === 403) {
  const errorData = await response.json().catch(() => ({}));

  const spotifyMessage =
    errorData?.error?.message ||
    errorData?.error_description ||
    errorData?.message ||
    "No additional details provided by Spotify.";

  console.error("Spotify 403 response:", errorData);

  throw new Error(
    `Spotify access denied: ${spotifyMessage}`
  );
}

  if (response.status === 429) {
    throw new Error(
      "Spotify rate limit reached. Please wait before retrying."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Spotify playback request failed (${response.status}).`
    );
  }

  const data = await response.json();

  if (!data.item) {
    return null;
  }

  const item = data.item;

  return {
    id: item.id,
    name: item.name,
    artists: item.artists
      ?.map((artist) => artist.name)
      .join(", "),
    album: item.album?.name,
    image:
      item.album?.images?.[0]?.url || null,
    duration_ms: item.duration_ms || 0,
    progress_ms: data.progress_ms || 0,
    is_playing: data.is_playing,
    url: item.external_urls?.spotify || null,
    device: data.device?.name || null,
  };
}

export function disconnectSpotify() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
}


export async function controlSpotifyPlayback(action) {
  if (!["play", "pause"].includes(action)) {
    throw new Error("Invalid playback action.");
  }

  const accessToken = await getSpotifyAccessToken();

  const response = await fetch(
    `https://api.spotify.com/v1/me/player/${action}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (response.status === 204 || response.ok) {
    return true;
  }

  if (response.status === 401) {
    localStorage.removeItem(TOKEN_KEY);
    throw new Error("Spotify session expired. Please reconnect.");
  }

  if (response.status === 404) {
    throw new Error("No active Spotify playback device was found.");
  }

  if (response.status === 403) {
    throw new Error(
      "Spotify denied playback control. Check your account and permissions."
    );
  }

  if (response.status === 429) {
    throw new Error("Spotify is receiving too many requests. Try again shortly.");
  }

  throw new Error(`Spotify playback control failed (${response.status}).`);
}
