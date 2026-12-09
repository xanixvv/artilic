
export async function fetchTrackLyrics(track, signal) {
  if (!track?.name || !track?.artists) {
    return {
      lines: [],
      timedLines: [],
      isSynced: false,
      hasWordTiming: false,
      status: "Connect Spotify and play a track to find its lyrics.",
    };
  }

  const params = new URLSearchParams({
    title: track.name,
    artist: track.artists,
    album: track.album || "",
    duration_ms: String(track.duration_ms || 0),
  });

  try {
    const response = await fetch(`/api/lyrics?${params.toString()}`, {
      signal,
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Lyrics request failed (${response.status}).`);
    }

    const result = await response.json();

    return {
      lines: result.lines || [],
      timedLines: result.timedLines || [],
      isSynced: Boolean(result.isSynced),
      hasWordTiming: Boolean(result.hasWordTiming),
      provider: result.provider || null,
      source: result.source || null,
      status: result.status || (
        result.lines?.length
          ? `Lyrics provided by ${result.provider || "Artilic"}`
          : "Lyrics aren't available for this track."
      ),
    };
  } catch (error) {
    if (error.name === "AbortError") throw error;

    console.error("Artilic lyrics lookup failed:", error);

    return {
      lines: [],
      timedLines: [],
      isSynced: false,
      hasWordTiming: false,
      provider: null,
      source: null,
      status: error.message || "Couldn't load lyrics.",
    };
  }
}
