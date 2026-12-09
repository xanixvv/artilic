
const LIRIQO_API = "https://api.liriqo-alfarrizi.my.id/v1";
const LRCLIB_API = "https://lrclib.net/api";

const USER_AGENT = "Artilic/1.0.0 (https://artilic.vercel.app)";
const CLIENT_ID = "artilic-web-production";

function normalize(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function artistMatches(found, wanted) {
  const a = normalize(found);
  const b = normalize(String(wanted || "").split(",")[0]);

  return Boolean(a && b && (a === b || a.includes(b) || b.includes(a)));
}

function durationMatches(found, wanted) {
  if (!found || !wanted) return true;
  return Math.abs(Number(found) - Number(wanted) / 1000) <= 18;
}

function reliableMatch(record, metadata, track) {
  const title = record?.title || record?.trackName ||
    metadata?.title || metadata?.trackName;

  const artist = record?.artist || record?.artistName ||
    metadata?.artist || metadata?.artistName;

  const duration = record?.duration || metadata?.duration;

  if (normalize(title) !== normalize(track.name)) return false;
  if (!artistMatches(artist, track.artists)) return false;
  if (!durationMatches(duration, track.duration_ms)) return false;

  return true;
}

function parseLrc(raw = "") {
  const result = [];

  for (const rawLine of raw.split(/\r?\n/)) {
    const matches = [
      ...rawLine.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g),
    ];

    const text = rawLine
      .replace(/(?:\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\])+/g, "")
      .trim();

    if (!text || !matches.length) continue;

    for (const match of matches) {
      const fraction = (match[3] || "0").padEnd(3, "0").slice(0, 3);

      result.push({
        timeMs:
          Number(match[1]) * 60000 +
          Number(match[2]) * 1000 +
          Number(fraction),
        endMs: null,
        text,
        words: [],
      });
    }
  }

  return result.sort((a, b) => a.timeMs - b.timeMs);
}

function normalizeLiriQoRecord(record, metadata) {
  const timed = Array.isArray(record?.timed) ? record.timed : [];

  const timedLines = timed
    .filter((line) => {
      return line && (
        typeof line.text === "string" ||
        (Array.isArray(line.words) && line.words.length)
      );
    })
    .map((line) => {
      const words = Array.isArray(line.words)
        ? line.words
        : Array.isArray(record?.words?.[line.id])
          ? record.words[line.id]
          : [];

      const text = line.text ||
        words.map((word) => word.text || "").join("");

      return {
        timeMs: Number(line.start) || 0,
        endMs: Number(line.end) || null,
        text: text.trim(),
        words: words.map((word) => ({
          text: word.text || "",
          startMs: Number(word.start) || 0,
          endMs: Number(word.end) || 0,
        })),
      };
    })
    .filter((line) => line.text);

  const plain = String(record?.plain || "").trim();

  const plainLines = plain
    .split(/\r?\n/)
    .map((text) => text.trim())
    .filter(Boolean);

  const lines = timedLines.length
    ? timedLines.map((line) => line.text)
    : plainLines;

  if (!lines.length) return null;

  return {
    lines,
    timedLines,
    isSynced: timedLines.length > 0,
    hasWordTiming: timedLines.some((line) => line.words.length > 0),
    provider:
      record?.upstreamProvider ||
      record?.lyricsSource ||
      record?.provider ||
      "LiriQo",
    album: metadata?.album || null,
    source: "LiriQo",
  };
}

async function fetchLiriQo(track) {
  const url = new URL(`${LIRIQO_API}/lyrics`);

  url.searchParams.set("title", track.name);
  url.searchParams.set("artist", track.artists);
  url.searchParams.set("full", "1");

  if (track.duration_ms) {
    url.searchParams.set(
      "duration",
      String(Math.round(track.duration_ms / 1000))
    );
  }

  if (track.album) {
    url.searchParams.set("album", track.album);
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      "X-Client-ID": CLIENT_ID,
    },
    signal: AbortSignal.timeout(30000),
  });

  if (response.status === 404) return null;

  if (response.status === 429) {
    throw new Error("Lyrics search is busy. Please try again shortly.");
  }

  if (!response.ok) {
    throw new Error(`LiriQo returned HTTP ${response.status}`);
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(
      typeof data.error === "string"
        ? data.error
        : "LiriQo could not complete the search."
    );
  }

  const metadata = data.metadata || {};
  const candidates = [
    data.primary,
    ...(Array.isArray(data.tracks) ? data.tracks : []),
  ].filter(Boolean);

  const seen = new Set();

  for (const candidate of candidates) {
    const key = candidate.provider || candidate.upstreamProvider ||
      JSON.stringify(candidate.timed?.[0] || candidate).slice(0, 80);

    if (seen.has(key)) continue;
    seen.add(key);

    const candidateMetadata = {
      ...metadata,
      ...(candidate.metadata || {}),
    };

    if (!reliableMatch(candidate, candidateMetadata, track)) {
      continue;
    }

    const normalized = normalizeLiriQoRecord(
      candidate,
      candidateMetadata
    );

    if (normalized) return normalized;
  }

  return null;
}

async function getLrclib(url) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      "X-User-Agent": USER_AGENT,
    },
    signal: AbortSignal.timeout(15000),
  });

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`LRCLIB returned HTTP ${response.status}`);
  }

  return response.json();
}

function reliableLrclibMatch(record, track) {
  if (!record || record.instrumental) return false;

  if (normalize(record.trackName) !== normalize(track.name)) {
    return false;
  }

  if (!artistMatches(record.artistName, track.artists)) {
    return false;
  }

  if (
    track.duration_ms &&
    record.duration &&
    Math.abs(track.duration_ms / 1000 - record.duration) > 18
  ) {
    return false;
  }

  return true;
}

async function fetchLrclib(track) {
  const params = new URLSearchParams({
    track_name: track.name,
    artist_name: track.artists,
  });

  if (track.album) params.set("album_name", track.album);

  if (track.duration_ms) {
    params.set("duration", String(Math.round(track.duration_ms / 1000)));
  }

  let record = await getLrclib(
    `${LRCLIB_API}/get?${params.toString()}`
  );

  if (!reliableLrclibMatch(record, track)) {
    const searchParams = new URLSearchParams({
      track_name: track.name,
      artist_name: track.artists,
    });

    const results = await getLrclib(
      `${LRCLIB_API}/search?${searchParams.toString()}`
    );

    record = Array.isArray(results)
      ? results.find((item) => reliableLrclibMatch(item, track)) || null
      : null;
  }

  if (!reliableLrclibMatch(record, track)) return null;

  const timedLines = record.syncedLyrics
    ? parseLrc(record.syncedLyrics)
    : [];

  const plainLines = String(record.plainLyrics || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const lines = timedLines.length
    ? timedLines.map((line) => line.text)
    : plainLines;

  if (!lines.length) return null;

  return {
    lines,
    timedLines,
    isSynced: timedLines.length > 0,
    hasWordTiming: false,
    provider: "LRCLIB",
    source: "LRCLIB",
    album: record.albumName || null,
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const track = {
    name: String(req.query.title || "").trim(),
    artists: String(req.query.artist || "").trim(),
    album: String(req.query.album || "").trim(),
    duration_ms: Number(req.query.duration_ms) || 0,
  };

  if (!track.name || !track.artists) {
    return res.status(400).json({
      error: "A track title and artist are required.",
    });
  }

  try {
    let result = null;

    try {
      result = await fetchLiriQo(track);
    } catch (error) {
      console.warn("LiriQo lookup failed:", error.message);
    }

    if (result) {
      return res.status(200).json(result);
    }

    try {
      result = await fetchLrclib(track);
    } catch (error) {
      console.warn("LRCLIB fallback failed:", error.message);
    }

    if (result) {
      return res.status(200).json(result);
    }

    return res.status(200).json({
      lines: [],
      timedLines: [],
      isSynced: false,
      hasWordTiming: false,
      provider: null,
      source: null,
      status: "No reliable lyrics were found for this recording.",
    });
  } catch (error) {
    console.error("Artilic lyrics API error:", error);

    return res.status(500).json({
      error: "The lyrics service is temporarily unavailable.",
    });
  }
}
