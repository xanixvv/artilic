
import {
  useEffect,
  useState,
  createContext,
  useContext,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { fetchTrackLyrics } from "./lyrics";
import { controlSpotifyPlayback } from "./spotify";

import {
  ArrowLeft,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  Disc3,
  Sparkles,
  Radio,
  Headphones,
  Maximize2,
  ExternalLink,
} from "lucide-react";

import "./Experience.css";

const LyricsContext = createContext({
  lines: [],
  timedLines: [],
  isSynced: false,
  status: "Connect Spotify and play a track to find its lyrics.",
});

const lyrics = [
  "Somewhere between the light",
  "and everything we left behind",
  "I found a little piece of you",
  "still dancing in the afterglow",
];

function getArchiveNotes(track) {
  const title = track?.track || "this song";
  const artist = track?.artist || "the artist";

  return [
    `A little world inside "${title}".`,
    `A sound left behind by ${artist}.`,
    "Some moments return without warning.",
    "And some are meant to stay.",
  ];
}

const TRACK_DURATION = 228;
const LYRIC_CYCLE_DURATION = 24;

const details = {
  archive: {
    label: "THE ARCHIVE",
    track: "Somewhere, Somehow",
    artist: "Artilic Demo Artist",
  },
  vinyl: {
    label: "VINYL ROOM",
    track: "A Side of Memories",
    artist: "Artilic Demo Artist",
  },
  afterhours: {
    label: "AFTER HOURS",
    track: "2:47 AM",
    artist: "Artilic Demo Artist",
  },
  y2k: {
    label: "Y2K FREQUENCY",
    track: "Digital Daydream",
    artist: "Artilic Demo Artist",
  },
  soft: {
    label: "SOFT FOCUS",
    track: "A Little Longer",
    artist: "Artilic Demo Artist",
  },
  freestyle: {
    label: "FREESTYLE",
    track: "Unfiltered",
    artist: "Artilic Demo Artist",
  },
};

function getTheme(world) {
  if (!world) return "archive";

  const name = world.className || world.name || "";

  const themes = {
    "after-hours": "afterhours",
    afterhours: "afterhours",
    y2k: "y2k",
    archive: "archive",
    vinyl: "vinyl",
    soft: "soft",
    freestyle: "freestyle",
  };

  return themes[name.toLowerCase()] || "archive";
}

function getActiveLine(progress) {
  const elapsed = (progress / 100) * TRACK_DURATION;
  return Math.floor(
    (elapsed % LYRIC_CYCLE_DURATION) / 6
  );
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

/* --------------------------------------------------
   LYRIC ANIMATION ENGINE
   Every world gets its own motion personality.
-------------------------------------------------- */

const wordVariants = {
  archive: {
    hidden: { opacity: 0, y: 9, rotateX: -25 },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: { duration: 0.45, ease: "easeOut" },
    },
    inactive: { opacity: 0.55, y: 0 },
  },

  vinyl: {
    hidden: { opacity: 0, rotateY: 70, x: 12 },
    visible: {
      opacity: 1,
      rotateY: 0,
      x: 0,
      transition: { duration: 0.65, ease: [0.2, 0.8, 0.2, 1] },
    },
    inactive: { opacity: 0.35, rotateY: 0 },
  },

  afterhours: {
    hidden: { opacity: 0, y: 22, filter: "blur(12px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
    },
    inactive: { opacity: 0.24, y: 5, filter: "blur(1px)" },
  },

  y2k: {
    hidden: { opacity: 0, x: -14, skewX: -12 },
    visible: {
      opacity: 1,
      x: 0,
      skewX: 0,
      transition: { duration: 0.3, ease: "backOut" },
    },
    inactive: { opacity: 0.28, x: 0 },
  },

  soft: {
    hidden: { opacity: 0, y: 12, filter: "blur(15px)", scale: 0.96 },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      scale: 1,
      transition: { duration: 1.15, ease: "easeOut" },
    },
    inactive: { opacity: 0.3, filter: "blur(2px)", scale: 0.98 },
  },

  freestyle: {
    hidden: { opacity: 0, y: 25, rotate: -8, scale: 0.7 },
    visible: {
      opacity: 1,
      y: 0,
      rotate: 0,
      scale: 1,
      transition: { duration: 0.55, type: "spring", stiffness: 180 },
    },
    inactive: { opacity: 0.3, scale: 0.88 },
  },
};

function LyricLines({
  activeLine,
  className = "",
  theme = "archive",
  lines: suppliedLines,
}) {
  const {
    lines: contextLines,
    status,
    isSynced,
  } = useContext(LyricsContext);

  const lines = suppliedLines ?? contextLines;
  const words = wordVariants[theme] || wordVariants.archive;

  if (!lines.length) {
    return (
      <div className={`experience-lyrics ${className}`}>
        <p className="lyrics-empty-state">
          {status || "Waiting for lyrics..."}
        </p>
      </div>
    );
  }

  return (
    <div className={`experience-lyrics ${className}`}>
      {lines.map((line, index) => {
        const active = !isSynced || index === activeLine;

        return (
          <motion.p
            key={`${theme}-${index}`}
            className={`experience-lyric ${
              active ? "is-active" : ""
            }`}
            animate={{
              opacity: active ? 1 : 0.3,
              y: active ? 0 : 7,
              scale: active ? 1 : 0.97,
            }}
            transition={{ duration: 0.5 }}
            aria-current={active ? "true" : undefined}
          >
            <motion.span
              className="lyric-word-container"
              initial="hidden"
              animate={active ? "visible" : "inactive"}
              variants={{
                visible: {
                  transition: {
                    staggerChildren:
                      theme === "freestyle" ? 0.09 : 0.055,
                    delayChildren: 0.04,
                  },
                },
                inactive: {
                  transition: { duration: 0.2 },
                },
              }}
              style={{ display: "inline" }}
            >
              {line.split(" ").map((word, wordIndex) => (
                <motion.span
                  key={`${word}-${wordIndex}`}
                  className="lyric-word"
                  variants={words}
                  style={{
                    display: "inline-block",
                    marginRight: "0.25em",
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </motion.span>

            {theme === "y2k" && active && (
              <motion.span
                className="lyric-glitch-layer"
                aria-hidden="true"
                initial={{ opacity: 0, x: -4 }}
                animate={{
                  opacity: [0, 0.8, 0, 0.5, 0],
                  x: [-4, 4, -2, 3, 0],
                }}
                transition={{
                  duration: 0.45,
                  ease: "linear",
                }}
              >
                {line}
              </motion.span>
            )}
          </motion.p>
        );
      })}
    </div>
  );
}

/* 01 — THE ARCHIVE */

function ArchiveExperience({ activeLine, track }) {
  const archiveNotes = getArchiveNotes(track);

  return (
    <div className="world-layout archive-layout">
      <div className="archive-topline">
        <span>ARTILIC JOURNAL / VOL. 001</span>
        <span>AN EXERCISE IN REMEMBERING</span>
      </div>

      <div className="archive-composition">
        <motion.div
          className="archive-photo archive-photo-one"
          animate={{ rotate: [-4, -2, -4], y: [0, -5, 0] }}
          transition={{ duration: 7, repeat: Infinity }}
        >
          <div className="archive-photo-image">
            <span>MEMORY NO. 024</span>
          </div>
          <span className="archive-photo-caption">
            A PLACE I USED TO KNOW.
          </span>
        </motion.div>

        <motion.div
          className="archive-paper-main"
          initial={{ y: 35, rotate: 3, opacity: 0 }}
          animate={{ y: 0, rotate: -2, opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <span className="archive-paper-label">
            ORIGINAL TRACK NOTES / VOL. 001
          </span>

          <h2>
            SOME<br />
            THINGS<br />
            <em>STAY.</em>
          </h2>

          <div className="archive-paper-rule" />

          <LyricLines
            activeLine={activeLine}
            className="archive-lyrics"
            theme="archive"
            lines={archiveNotes}
          />

          <span className="archive-paper-footer">
            FILE 001 — STILL HERE
          </span>
        </motion.div>

        <motion.div
          className="archive-sticky-note"
          animate={{ rotate: [7, 9, 7], y: [0, 7, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
        >
          don't forget<br />
          how this felt.
          <span>— YOU, PROBABLY</span>
        </motion.div>

        <div className="archive-index-mark">A / 001</div>
      </div>

      <div className="archive-bottomline">
        <span>COLLECTED MOMENTS</span>
        <span>EVERY SONG LEAVES SOMETHING BEHIND.</span>
      </div>
    </div>
  );
}

/* 02 — VINYL ROOM */

function VinylExperience({ activeLine }) {
  return (
    <div className="world-layout vinyl-layout">
      <div className="vinyl-room-heading">
        <span>ARTILIC RECORDS</span>
        <span>EST. MMXXVI</span>
      </div>

      <div className="vinyl-room-content">
        <div className="vinyl-record-area">
          <motion.div
            className="vinyl-record-large"
            animate={{ rotate: 360 }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <div className="vinyl-record-center">
              <Disc3 size={43} />
              <span>ARTILIC</span>
              <small>SIDE A</small>
            </div>
          </motion.div>

          <div className="vinyl-record-shadow" />
        </div>

        <div className="vinyl-sleeve-large">
          <div className="vinyl-sleeve-top">
            <span>ARTILIC / RECORD NO. 001</span>
            <span>33⅓ RPM</span>
          </div>

          <h2>
            LET THE<br />
            RECORD<br />
            <em>SPIN.</em>
          </h2>

          <div className="vinyl-sleeve-lyrics">
            <span>NOW PLAYING / LYRICS</span>
            <LyricLines
              activeLine={activeLine}
              className="vinyl-lyrics"
              theme="vinyl"
            />
          </div>

          <div className="vinyl-sleeve-footer">
            <span>STEREO</span>
            <span>MADE TO BE FELT.</span>
          </div>
        </div>
      </div>

      <div className="vinyl-room-bottom">
        <Headphones size={16} />
        <span>BEST EXPERIENCED WITH HEADPHONES</span>
      </div>
    </div>
  );
}

/* 03 — AFTER HOURS */

function AfterHoursExperience({ activeLine }) {
  return (
    <div className="world-layout afterhours-layout">
      <div className="afterhours-stars">
        {Array.from({ length: 30 }, (_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 100}%`,
              animationDelay: `${(i % 7) * 0.4}s`,
            }}
          />
        ))}
      </div>

      <div className="afterhours-top">
        <span>NO SLEEP CLUB</span>
        <span>THURSDAY / 02:47 AM</span>
      </div>

      <div className="afterhours-main">
        <motion.div
          className="afterhours-moon-large"
          animate={{
            scale: [1, 1.04, 1],
            opacity: [0.75, 1, 0.75],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />

        <div className="afterhours-copy">
          <span className="afterhours-eyebrow">
            SOMEWHERE AFTER MIDNIGHT
          </span>

          <h2>
            NOTHING<br />
            <span>FEELS</span><br />
            THE SAME.
          </h2>

          <LyricLines
            activeLine={activeLine}
            className="afterhours-lyrics"
            theme="afterhours"
          />
        </div>
      </div>

      <div className="afterhours-bottom">
        <span>THE CITY IS STILL AWAKE.</span>
        <span>YOU ARE NOT ALONE IN THIS.</span>
      </div>
    </div>
  );
}

/* 04 — Y2K FREQUENCY */

function Y2KExperience({ activeLine }) {
  return (
    <div className="world-layout y2k-layout">
      <div className="y2k-grid-bg" />

      <div className="y2k-header">
        <div className="y2k-logo">
          ARTILIC<span>®</span>
        </div>

        <div className="y2k-status">
          <span className="y2k-status-dot" />
          TRANSMISSION ACTIVE
        </div>

        <span>SYS. 2000 / 20XX</span>
      </div>

      <div className="y2k-main">
        <div className="y2k-side-info">
          <span>INCOMING SIGNAL</span>
          <strong>001.04</strong>
          <span>FREQUENCY</span>
          <strong>∞ MHz</strong>
          <Radio size={21} />
        </div>

        <div className="y2k-orb-area">
          <div className="y2k-orb-ring ring-a" />
          <div className="y2k-orb-ring ring-b" />

          <motion.div
            className="y2k-chrome-orb"
            animate={{ rotate: 360 }}
            transition={{
              duration: 22,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          <div className="y2k-orb-crosshair">+</div>
        </div>

        <div className="y2k-lyrics-panel">
          <span>DATA STREAM / LYRICS</span>

          <LyricLines
            activeLine={activeLine}
            className="y2k-lyrics"
            theme="y2k"
          />
        </div>
      </div>

      <div className="y2k-footer">
        <span>CONNECTED TO THE FEELING</span>

        <div className="y2k-equalizer">
          {Array.from({ length: 24 }, (_, i) => (
            <motion.span
              key={i}
              animate={{
                height: [
                  5 + (i % 5) * 3,
                  20 + (i % 7) * 4,
                  5,
                ],
              }}
              transition={{
                duration: 0.7 + (i % 6) * 0.1,
                repeat: Infinity,
                delay: i * 0.025,
              }}
            />
          ))}
        </div>

        <span>END OF TRANSMISSION</span>
      </div>
    </div>
  );
}

/* 05 — SOFT FOCUS */

function SoftExperience({ activeLine }) {
  return (
    <div className="world-layout soft-layout">
      <div className="soft-glow soft-glow-one" />
      <div className="soft-glow soft-glow-two" />
      <div className="soft-glow soft-glow-three" />

      <div className="soft-top">
        <span>a little space for yourself.</span>
        <Sparkles size={17} />
      </div>

      <div className="soft-center">
        <motion.div
          className="soft-floating-orb"
          animate={{
            y: [0, -20, 0],
            scale: [1, 1.06, 1],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="soft-glass-card"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
        >
          <span className="soft-card-eyebrow">
            A MOMENT OUT OF TIME
          </span>

          <h2>
            take it<br />
            <em>slow.</em>
          </h2>

          <LyricLines
            activeLine={activeLine}
            className="soft-lyrics"
            theme="soft"
          />

          <span className="soft-card-bottom">
            BREATHE IN. LET GO.
          </span>
        </motion.div>
      </div>

      <div className="soft-bottom">
        <span>01 — INHALE</span>
        <span>02 — LISTEN</span>
        <span>03 — EXHALE</span>
      </div>
    </div>
  );
}

/* 06 — FREESTYLE */

function FreestyleExperience({ activeLine }) {
  const positions = [
    { left: "7%", top: "18%", rotate: -8 },
    { left: "48%", top: "33%", rotate: 3 },
    { left: "17%", top: "63%", rotate: 5 },
    { left: "55%", top: "72%", rotate: -4 },
  ];

  return (
    <div className="world-layout freestyle-layout">
      <div className="freestyle-header">
        <span>ARTILIC / EXPERIMENT 006</span>
        <span>NO FORMAT. NO RULES.</span>
      </div>

      <div className="freestyle-canvas">
        <motion.div
          className="freestyle-big-type"
          animate={{
            rotate: [-4, -2, -4],
            scale: [1, 1.025, 1],
          }}
          transition={{ duration: 7, repeat: Infinity }}
        >
          FEEL<br />
          <span>EVERY</span><br />
          THING.
        </motion.div>

        <motion.div
          className="freestyle-shape freestyle-shape-a"
          animate={{ rotate: 360, x: [0, 18, 0] }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <motion.div
          className="freestyle-shape freestyle-shape-b"
          animate={{ rotate: -360, y: [0, -15, 0] }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <div className="freestyle-lyric-field">
          {useContext(LyricsContext).lines.map((line, index) => {
            const active = index === activeLine;

            return (
              <motion.div
                key={line}
                className={`freestyle-lyric ${
                  active ? "is-active" : ""
                }`}
                style={{
                    left: positions[index % positions.length].left,
                    top: positions[index % positions.length].top,
                    rotate: positions[index % positions.length].rotate,
                    }}
                animate={
                  active
                    ? {
                        opacity: 1,
                        scale: [0.75, 1.12, 1],
                        y: [-20, 0],
                        rotate: [
                          positions[index].rotate - 8,
                          positions[index].rotate + 4,
                          positions[index].rotate,
                        ],
                      }
                    : {
                        opacity: 0.25,
                        scale: 0.88,
                        y: 0,
                      }
                }
                transition={{
                  duration: 0.7,
                  type: "spring",
                  stiffness: 150,
                }}
              >
                {line.split(" ").map((word, wordIndex) => (
                  <motion.span
                    key={`${word}-${wordIndex}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{
                      opacity: active ? 1 : 0.7,
                      y: 0,
                      rotate: active
                        ? (wordIndex % 2 === 0 ? -2 : 2)
                        : 0,
                    }}
                    transition={{
                      delay: active ? wordIndex * 0.07 : 0,
                      duration: 0.35,
                    }}
                    style={{
                      display: "inline-block",
                      marginRight: "0.22em",
                    }}
                  >
                    {word}
                  </motion.span>
                ))}
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="freestyle-footer">
        <span>LET THE MUSIC DO WHAT IT WANTS.</span>
        <span>ART IS NOT SUPPOSED TO SIT STILL.</span>
      </div>
    </div>
  );
}

/* WORLD SELECTOR */

function ExperienceContent({ theme, activeLine, track }) {
  switch (theme) {
    case "archive":
      return (
        <ArchiveExperience
          activeLine={activeLine}
          track={track}
        />
      );

    case "vinyl":
      return <VinylExperience activeLine={activeLine} />;

    case "afterhours":
      return <AfterHoursExperience activeLine={activeLine} />;

    case "y2k":
      return <Y2KExperience activeLine={activeLine} />;

    case "soft":
      return <SoftExperience activeLine={activeLine} />;

    case "freestyle":
      return <FreestyleExperience activeLine={activeLine} />;

    default:
      return (
        <ArchiveExperience
          activeLine={activeLine}
          track={track}
        />
      );
  }
}

/* MAIN EXPERIENCE */

export default function Experience({
  spotifyConnected,
  spotifyTrack,
  onDisconnectSpotify,
}) {
  const [activeWorld, setActiveWorld] = useState(null);
  const [activeLine, setActiveLine] = useState(0);

  const [lyricsLines, setLyricsLines] = useState([]);
  const [timedLyrics, setTimedLyrics] = useState([]);
  const [lyricsSynced, setLyricsSynced] = useState(false);

  const [lyricsStatus, setLyricsStatus] = useState(
    "Connect Spotify and play a track to find its lyrics."
  );

  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackBusy, setPlaybackBusy] = useState(false);
  const [playbackOverride, setPlaybackOverride] = useState(null);
  const [playbackError, setPlaybackError] = useState("");

  const theme = getTheme(activeWorld);
  const fallbackTrack = details[theme] || details.archive;

  /* Load lyrics whenever the Spotify track changes. */

  useEffect(() => {
    if (!spotifyConnected || !spotifyTrack?.name) {
      setLyricsLines([]);
      setTimedLyrics([]);
      setLyricsSynced(false);
      setLyricsStatus(
        "Connect Spotify and play a track to find its lyrics."
      );
      return;
    }

    const controller = new AbortController();

    async function loadLyrics() {
      setLyricsLines([]);
      setTimedLyrics([]);
      setLyricsSynced(false);
      setLyricsStatus("Searching for matching lyrics...");
      setActiveLine(-1);

      try {
        const result = await fetchTrackLyrics(
          spotifyTrack,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setLyricsLines(result.lines || []);
        setTimedLyrics(result.timedLines || []);
        setLyricsSynced(Boolean(result.isSynced));
        setLyricsStatus(
          result.status || "Lyrics loaded."
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Lyrics loading error:", error);
          setLyricsStatus("Couldn't load lyrics.");
        }
      }
    }

    loadLyrics();

    return () => controller.abort();
  }, [
    spotifyConnected,
    spotifyTrack?.id,
    spotifyTrack?.name,
    spotifyTrack?.artists,
    spotifyTrack?.album,
    spotifyTrack?.duration_ms,
  ]);

  /* Open a selected world. */

  useEffect(() => {
    const openExperience = (event) => {
      setActiveWorld(event.detail);
      setActiveLine(0);
    };

    window.addEventListener("artilic:open-world", openExperience);

    return () => {
      window.removeEventListener("artilic:open-world", openExperience);
    };
  }, []);

  /* Estimate playback position between Spotify updates. */

  useEffect(() => {
    if (!spotifyTrack) {
      setPlaybackPosition(0);
      return;
    }

    const startingPosition = spotifyTrack.progress_ms || 0;
    const startedAt = Date.now();

    setPlaybackPosition(startingPosition);

    const timer = window.setInterval(() => {
      const elapsed = spotifyTrack.is_playing
        ? Date.now() - startedAt
        : 0;

      setPlaybackPosition(
        Math.min(
          spotifyTrack.duration_ms || Infinity,
          startingPosition + elapsed
        )
      );
    }, 100);

    return () => window.clearInterval(timer);
  }, [
    spotifyTrack?.id,
    spotifyTrack?.progress_ms,
    spotifyTrack?.is_playing,
    spotifyTrack?.duration_ms,
  ]);

  /* Find the lyric matching the current playback timestamp. */

  useEffect(() => {
    if (!lyricsSynced || !timedLyrics.length) {
      setActiveLine(-1);
      return;
    }

    let currentIndex = -1;

    for (let i = 0; i < timedLyrics.length; i++) {
      if (timedLyrics[i].timeMs <= playbackPosition) {
        currentIndex = i;
      } else {
        break;
      }
    }

    setActiveLine(currentIndex);
  }, [playbackPosition, timedLyrics, lyricsSynced]);

  /* Escape closes the experience. */

  useEffect(() => {
    if (!activeWorld) return;

    const handleKey = (event) => {
      if (event.key === "Escape") {
        setActiveWorld(null);
      }
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [activeWorld]);

  const closeExperience = () => {
    setActiveWorld(null);
  };

  const currentTrack = spotifyTrack
    ? {
        track: spotifyTrack.name,
        artist: spotifyTrack.artists,
        image: spotifyTrack.image,
        url: spotifyTrack.url,
      }
    : {
        track: fallbackTrack.track,
        artist: fallbackTrack.artist,
        image: null,
        url: null,
      };

  const duration = spotifyTrack?.duration_ms || 0;
  const position = playbackPosition;

  const progress = duration
    ? Math.min((position / duration) * 100, 100)
    : 0;

  const formatMilliseconds = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  const displayedPlaying =
    playbackOverride ?? Boolean(spotifyTrack?.is_playing);

  useEffect(() => {
    setPlaybackOverride(null);
  }, [spotifyTrack?.is_playing, spotifyTrack?.id]);

  const togglePlayback = async () => {
    if (!spotifyConnected || !spotifyTrack || playbackBusy) return;

    const nextPlaying = !displayedPlaying;

    setPlaybackOverride(nextPlaying);
    setPlaybackBusy(true);
    setPlaybackError("");

    try {
      await controlSpotifyPlayback(
        nextPlaying ? "play" : "pause"
      );
    } catch (error) {
      setPlaybackOverride(null);
      setPlaybackError(error.message);
      console.error("Playback control error:", error);
    } finally {
      setPlaybackBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {activeWorld && (
        <motion.section
          key="artilic-experience"
          className={`artilic-experience experience-${theme}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <header className="experience-header">
            <button
              className="experience-back"
              onClick={closeExperience}
            >
              <ArrowLeft size={16} />
              <span>BACK TO WORLDS</span>
            </button>

            <div className="experience-brand">
              artilic<span>.</span>
            </div>

            <div className="experience-header-right">
              <span
                className={`experience-live-dot ${
                  spotifyConnected ? "spotify-online" : ""
                }`}
              />

              <span>
                {spotifyConnected
                  ? "SPOTIFY CONNECTED"
                  : fallbackTrack.label}
              </span>
            </div>
          </header>

          <main className="experience-stage">
            <AnimatePresence mode="wait">
              <motion.div
                key={theme}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                style={{ width: "100%", height: "100%" }}
              >
                <LyricsContext.Provider
                  value={{
                    lines: lyricsLines,
                    timedLines: timedLyrics,
                    isSynced: lyricsSynced,
                    status: lyricsStatus,
                  }}
                >
                  <ExperienceContent
                    theme={theme}
                    activeLine={activeLine}
                    track={currentTrack}
                  />
                </LyricsContext.Provider>
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="experience-player">
            <div className="player-track">
              <div
                className="player-cover"
                style={
                  currentTrack.image
                    ? {
                        backgroundImage: `url("${currentTrack.image}")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : {}
                }
              >
                {!currentTrack.image && <span>A.</span>}
              </div>

              <div className="player-track-info">
                <strong>{currentTrack.track}</strong>
                <span>{currentTrack.artist}</span>
              </div>
            </div>

            <div className="player-center">
              <div className="player-controls">
                <button
                  aria-label="Previous track"
                  disabled
                  title="Playback controls are not enabled yet"
                >
                  <SkipBack size={17} />
                </button>

                <button
                  className="player-play"
                  aria-label={
                    displayedPlaying ? "Pause track" : "Play track"
                  }
                  disabled={
                    !spotifyConnected || !spotifyTrack || playbackBusy
                  }
                  onClick={togglePlayback}
                  title={
                    playbackError ||
                    (displayedPlaying ? "Pause track" : "Play track")
                  }
                >
                  {displayedPlaying
                    ? <Pause size={17} />
                    : <Play size={17} />}
                </button>

                <button
                  aria-label="Next track"
                  disabled
                  title="Playback controls are not enabled yet"
                >
                  <SkipForward size={17} />
                </button>
              </div>

              <div className="player-timeline">
                <span>
                  {spotifyTrack
                    ? formatMilliseconds(position)
                    : "0:00"}
                </span>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  disabled
                  readOnly
                  aria-label="Spotify track progress"
                />

                <span>
                  {spotifyTrack
                    ? formatMilliseconds(duration)
                    : "0:00"}
                </span>
              </div>
            </div>

            <div className="player-extras">
              <span className="spotify-playback-status">
                {spotifyConnected
                  ? spotifyTrack
                    ? displayedPlaying
                      ? "PLAYING"
                      : "PAUSED"
                    : "NO ACTIVE TRACK"
                  : "DEMO MODE"}
              </span>

              {spotifyConnected && (
                <button
                  className="spotify-disconnect"
                  onClick={onDisconnectSpotify}
                >
                  DISCONNECT
                </button>
              )}
            </div>
          </footer>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
