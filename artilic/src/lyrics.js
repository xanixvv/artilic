
const API = "https://lrclib.net/api";

const HEADERS = {
  "X-User-Agent": "Artilic/1.0 (https://artilic.vercel.app)",
};

function normalize(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function parseSyncedLyrics(raw = "") {
  const entries = [];

  for (const rawLine of raw.split(/\r?\n/)) {
    const matches = [...rawLine.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];

    const text = rawLine
      .replace(/(?:\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\])+/g, "")
      .trim();

    if (!text || !matches.length) continue;

    for (const match of matches) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const fraction = match[3] || "0";
      const milliseconds = Number(fraction.padEnd(3, "0").slice(0, 3));

      entries.push({
        timeMs: minutes * 60000 + seconds * 1000 + milliseconds,
        text,
      });
    }
  }

  return entries.sort((a, b) => a.timeMs - b.timeMs);
}

function parsePlainLyrics(raw = "") {
  return raw
    .split(/\r?\n/)
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => ({ timeMs: null, text }));
}

function isReliableMatch(record, track) {
  if (!record || record.instrumental) return false;

  const wantedTitle = normalize(track.name);
  const foundTitle = normalize(record.trackName);

  if (!wantedTitle || wantedTitle !== foundTitle) return false;

  const wantedArtist = normalize(
    String(track.artists || "").split(",")[0]
  );
  const foundArtist = normalize(record.artistName || "");

  if (
    !wantedArtist ||
    !foundArtist ||
    !foundArtist.includes(wantedArtist)
  ) {
    return false;
  }

  if (track.duration_ms && record.duration) {
    const wantedDuration = track.duration_ms / 1000;
    if (Math.abs(wantedDuration - record.duration) > 12) {
      return false;
    }
  }

  // If both albums are known, reject a clearly different album.
  if (track.album && record.albumName) {
    const wantedAlbum = normalize(track.album);
    const foundAlbum = normalize(record.albumName);

    if (wantedAlbum && foundAlbum && wantedAlbum !== foundAlbum) {
      return false;
    }
  }

  return true;
}

async function getJson(url, signal) {
  const response = await fetch(url, {
    signal,
    headers: HEADERS,
  });

  if (response.status === 404) return null;

  if (response.status === 429) {
    throw new Error("Lyrics service is busy. Try again shortly.");
  }

  if (!response.ok) {
    throw new Error("Lyrics service is temporarily unavailable.");
  }

  return response.json();
}

export async function fetchTrackLyrics(track, signal) {
  if (!track?.name || !track?.artists) {
    return {
      lines: [],
      timedLines: [],
      isSynced: false,
      status: "No track is currently playing.",
    };
  }

  const params = new URLSearchParams({
    track_name: track.name,
    artist_name: track.artists,
  });

  if (track.album) params.set("album_name", track.album);

  if (track.duration_ms) {
    params.set("duration", String(Math.round(track.duration_ms / 1000)));
  }

  try {
    let record = await getJson(
      `${API}/get?${params.toString()}`,
      signal
    );

    // Exact lookup can miss alternate metadata. Search, but only
    // accept a result that passes the same strict recording checks.
    if (!record) {
      const searchParams = new URLSearchParams({
        track_name: track.name,
        artist_name: track.artists,
      });

      const results = await getJson(
        `${API}/search?${searchParams.toString()}`,
        signal
      );

      record = Array.isArray(results)
        ? results.find((item) => isReliableMatch(item, track)) || null
        : null;
    }

    if (!record || !isReliableMatch(record, track)) {
      return {
        lines: [],
        timedLines: [],
        isSynced: false,
        status: "No reliable lyric match found for this recording.",
      };
    }

    if (record.instrumental) {
      return {
        lines: [],
        timedLines: [],
        isSynced: false,
        status: "This track is marked as instrumental.",
      };
    }

    const timedLines = record.syncedLyrics
      ? parseSyncedLyrics(record.syncedLyrics)
      : [];

    if (timedLines.length) {
      return {
        lines: timedLines.map((line) => line.text),
        timedLines,
        isSynced: true,
        status: "Synced lyrics provided by LRCLIB",
      };
    }

    const plainLines = parsePlainLyrics(record.plainLyrics || "");

    if (!plainLines.length) {
      return {
        lines: [],
        timedLines: [],
        isSynced: false,
        status: "Lyrics aren't available for this track.",
      };
    }

    return {
      lines: plainLines.map((line) => line.text),
      timedLines: [],
      isSynced: false,
      status: "Lyrics provided by LRCLIB · timing unavailable",
    };
  } catch (error) {
    if (error.name === "AbortError") throw error;

    console.error("Lyrics lookup failed:", error);

    return {
      lines: [],
      timedLines: [],
      isSynced: false,
      status: error.message || "Couldn't load lyrics. Please try again.",
    };
  }
}
