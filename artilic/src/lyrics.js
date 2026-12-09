const API = "https://lrclib.net/api";

const HEADERS = {
  "X-User-Agent": "Artilic/1.0 (https://artilic.vercel.app)",
};

function normalize(value = "") {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function extractLines(record) {
  const raw = record.plainLyrics || record.syncedLyrics || "";

  return raw
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(
          /^(?:\s*\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]\s*)+/,
          ""
        )
        .trim()
    )
    .filter(Boolean);
}

export async function fetchTrackLyrics(track, signal) {
  if (!track?.name || !track?.artists) {
    return {
      lines: [],
      status: "No track is currently playing.",
    };
  }

  const params = new URLSearchParams({
    track_name: track.name,
    artist_name: track.artists,
  });

  if (track.album) {
    params.set("album_name", track.album);
  }

  if (track.duration_ms) {
    params.set(
      "duration",
      String(Math.round(track.duration_ms / 1000))
    );
  }

  try {
    let response = await fetch(
      `${API}/get?${params.toString()}`,
      {
        signal,
        headers: HEADERS,
      }
    );

    let record = null;

    if (response.ok) {
      record = await response.json();
    } else if (response.status === 404) {
      // Fallback search if the exact track signature isn't found.
      const searchParams = new URLSearchParams({
        track_name: track.name,
        artist_name: track.artists,
      });

      const searchResponse = await fetch(
        `${API}/search?${searchParams.toString()}`,
        {
          signal,
          headers: HEADERS,
        }
      );

      if (searchResponse.ok) {
        const results = await searchResponse.json();

        const firstArtist = track.artists.split(",")[0];

        record =
          results.find(
            (item) =>
              normalize(item.trackName) === normalize(track.name) &&
              normalize(item.artistName).includes(
                normalize(firstArtist)
              )
          ) || null;
      }
    } else if (response.status === 429) {
      return {
        lines: [],
        status: "Lyrics service is busy. Try again shortly.",
      };
    } else if (response.status >= 500) {
      return {
        lines: [],
        status: "Lyrics service is temporarily unavailable.",
      };
    }

    if (!record) {
      return {
        lines: [],
        status: "No lyrics found for this track yet.",
      };
    }

    if (record.instrumental) {
      return {
        lines: [],
        status: "This track is marked as instrumental.",
      };
    }

    const lines = extractLines(record);

    if (!lines.length) {
      return {
        lines: [],
        status: "Lyrics aren't available for this track.",
      };
    }

    return {
      lines,
      status: "Lyrics provided by LRCLIB",
      source: record.plainLyrics
        ? "plain"
        : "timestamped",
    };
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    console.error("Lyrics lookup failed:", error);

    return {
      lines: [],
      status: "Couldn't load lyrics. Please try again.",
    };
  }
}