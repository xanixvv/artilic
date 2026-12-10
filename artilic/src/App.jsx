
import { useEffect, useState, useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionTemplate,
} from "framer-motion";

import {
  ArrowDown,
  ArrowUpRight,
  Menu,
  X,
  Sparkles,
  Music2,
} from "lucide-react";

import Experience from "./Experience";

import {
  connectSpotify,
  completeSpotifyCallback,
  disconnectSpotify,
  getSpotifyPlayback,
  hasSpotifySession,
} from "./spotify";

/* =========================================
   WORLDS DATA
========================================= */

const worlds = [
  {
    number: "01",
    name: "Atlas",
    description: "A collection of memories, fragments and moments.",
    category: "EDITORIAL / COLLAGE",
    className: "archive",
  },
  {
    number: "02",
    name: "Vinyl",
    description: "Where music feels like it used to.",
    category: "ANALOG / RETRO",
    className: "vinyl",
  },
  {
    number: "03",
    name: "Nocturne",
    description: "For the songs that only make sense at night.",
    category: "CINEMATIC / DARK",
    className: "after-hours",
  },
  {
    number: "04",
    name: "Typeplay",
    description: "A little distortion never hurt anybody.",
    category: "DIGITAL / FUTURISTIC",
    className: "y2k",
  },
  {
    number: "05",
    name: "Daydream",
    description: "Somewhere between a dream and a memory.",
    category: "DREAMY / AMBIENT",
    className: "soft",
  },
  {
    number: "06",
    name: "Freestyle",
    description: "No rules. Just let the music take over.",
    category: "EXPERIMENTAL / MOTION",
    className: "freestyle",
  },
  {
    number: "07",
    name: "Hinglish",
    description: "Some feelings sound different in another script.",
    category: "TYPE / LANGUAGE EXPERIMENT",
    className: "hinglish",
  },
];

/* =========================================
   OPEN EXPERIENCE
========================================= */

function openWorld(world) {
  window.dispatchEvent(
    new CustomEvent("artilic:open-world", {
      detail: world,
    })
  );
}

/* =========================================
   NAVBAR
========================================= */

function Navbar({ spotifyError }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <a href="#top" className="brand" onClick={closeMenu}>
        artilic<span>.</span>
      </a>

      <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
        <a href="#worlds" onClick={closeMenu}>
          Experiences
        </a>

        <a href="#about" onClick={closeMenu}>
          About
        </a>

        <a href="#footer" onClick={closeMenu}>
          Contact
        </a>
      </nav>

      <div className="nav-right">
        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {spotifyError && (
        <div className="homepage-spotify-error">
          {spotifyError}
        </div>
      )}
    </header>
  );
}

/* =========================================
   HERO ARTWORK
========================================= */

function HeroArtwork({ spotifyTrack }) {
  const [expanded, setExpanded] = useState(false);
  const [albumCovers, setAlbumCovers] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function loadAlbumCovers() {
      const artists = [
        "The Weeknd",
        "Frank Ocean",
        "SZA",
        "Travis Scott",
      ];

      try {
        const results = await Promise.all(
          artists.map(async (artist) => {
            const response = await fetch(
              `https://itunes.apple.com/search?term=${encodeURIComponent(
                artist
              )}&entity=album&limit=20`
            );

            if (!response.ok) return [];

            const data = await response.json();

            const albums = (data.results || []).filter(
              (album) =>
                album.artistName
                  ?.toLowerCase()
                  .includes(artist.toLowerCase()) &&
                album.artworkUrl100
            );

            return albums.slice(0, 3);
          })
        );

        if (cancelled) return;

        const combined = results
          .flat()
          .filter(
            (album, index, self) =>
              index ===
              self.findIndex(
                (item) =>
                  item.collectionId === album.collectionId
              )
          );

        const shuffled = [...combined].sort(
          () => Math.random() - 0.5
        );

        setAlbumCovers(shuffled.slice(0, 4));
      } catch (error) {
        console.error("Album artwork loading error:", error);
      }
    }

    loadAlbumCovers();

    return () => {
      cancelled = true;
    };
  }, []);

  const currentTitle =
    spotifyTrack?.name || "Your soundtrack";

  const currentArtist =
    spotifyTrack?.artists || "Connect Spotify to begin";

  const currentImage = spotifyTrack?.image;

  const recommendations = albumCovers.map((album, index) => ({
    title: album.collectionName,
    artist: album.artistName,
    image: album.artworkUrl100?.replace(
      "100x100bb",
      "600x600bb"
    ),
    tone: `folder-card-${index + 1}`,
  }));

  return (
    <div
      className={`hero-artwork music-folder-artwork ${
        expanded ? "folder-expanded" : ""
      }`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div className="music-folder-heading">
        <span className="music-folder-kicker">
          YOUR MUSIC, IN MOTION
        </span>

        <span className="music-folder-brand">
          ARTILIC / 001
        </span>
      </div>

      <button
        className="music-folder-trigger"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-label={
          expanded ? "Close music folder" : "Open music folder"
        }
      >
        <span className="music-folder-tab">
          <Music2 size={15} />
          <span>YOUR ROTATION</span>
        </span>

        <div className="music-folder-cards">
          {recommendations.map((song, index) => (
            <motion.div
              key={song.title}
              className={`music-folder-card ${song.tone}`}
              animate={{
                x: expanded
                  ? (index - 1.5) * 78
                  : (index - 1.5) * 32,

                y: expanded
                  ? index % 2
                    ? 8
                    : -8
                  : 0,

                rotate: expanded
                  ? (index - 1.5) * 8
                  : (index - 1.5) * 5,

                scale: expanded ? 1 : 0.92,
              }}
              transition={{
                type: "spring",
                stiffness: 130,
                damping: 17,
              }}
              style={{
                zIndex: index + 1,
                backgroundImage: song.image
                  ? `url("${song.image}")`
                  : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <span className="folder-card-index">
                0{index + 1}
              </span>

              <span className="folder-card-title">
                {song.title}
              </span>

              <span className="folder-card-artist">
                {song.artist}
              </span>
            </motion.div>
          ))}

          <motion.div
            className="music-folder-card music-folder-current"
            animate={{
              x: 0,
              y: expanded ? -14 : -4,
              rotate: 0,
              scale: expanded ? 1.08 : 1,
            }}
            transition={{
              type: "spring",
              stiffness: 150,
              damping: 17,
            }}
            style={{ zIndex: 10 }}
          >
            <div
              className="folder-current-cover"
              style={
                currentImage
                  ? {
                      backgroundImage: `url("${currentImage}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : {}
              }
            >
              {!currentImage && <Music2 size={35} />}
            </div>

            <div className="folder-current-info">
              <span className="folder-current-label">
                {spotifyTrack
                  ? "NOW PLAYING"
                  : "YOUR SOUNDTRACK"}
              </span>

              <strong>{currentTitle}</strong>
              <small>{currentArtist}</small>
            </div>
          </motion.div>
        </div>

        <span className="music-folder-hint">
          {expanded
            ? "TAP TO CLOSE"
            : "HOVER OR TAP TO OPEN"}
        </span>
      </button>

      <div className="glass-player-dock">
        <div className="glass-player-art">
          {currentImage ? (
            <img src={currentImage} alt="" />
          ) : (
            <Music2 size={18} />
          )}
        </div>

        <div className="glass-player-info">
          <strong>{currentTitle}</strong>
          <span>{currentArtist}</span>
        </div>

        <div className="glass-player-wave">
          {[12, 22, 15, 28, 17, 25, 11].map(
            (height, index) => (
              <motion.span
                key={index}
                animate={{
                  height: [
                    height,
                    height * 0.45,
                    height,
                  ],
                }}
                transition={{
                  duration: 0.8 + index * 0.12,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            )
          )}
        </div>

        <span className="glass-player-status">
          {spotifyTrack?.is_playing ? "LIVE" : "ARTILIC"}
        </span>
      </div>

      <div className="music-folder-caption">
        <span>COLLECT MOMENTS.</span>
        <span>PLAY THEM DIFFERENTLY.</span>
      </div>
    </div>
  );
}

/* =========================================
   HERO
========================================= */

function Hero({
  spotifyTrack,
  spotifyConnected,
  spotifyLoading,
  onConnect,
  onDisconnect,
}) {
  return (
    <section className="hero">
      <div className="hero-grid">
        <div className="hero-topline">
          <span>THE VISUAL SIDE OF MUSIC</span>
          <span>
            AN INTERACTIVE MUSIC EXPERIENCE / 2026
          </span>
        </div>

        <div className="hero-main">
          <div className="hero-copy">
            <span className="hero-eyebrow">
              A NEW DIMENSION OF LISTENING
            </span>

            <h1>
              MUSIC,
              <br />
              <span>BEYOND WORDS.</span>
            </h1>

            <p>
              Every song has a world.
              <br />
              Step inside yours.
            </p>

            <div className="hero-actions">
              <a href="#worlds" className="button-primary">
                Explore the worlds
                <ArrowDown size={16} />
              </a>

              <button
                className="button-text"
                onClick={
                  spotifyConnected
                    ? onDisconnect
                    : onConnect
                }
                disabled={spotifyLoading}
              >
                {spotifyLoading
                  ? "Connecting..."
                  : spotifyConnected
                    ? "Disconnect Spotify"
                    : "Connect Spotify"}

                <ArrowUpRight size={16} />
              </button>
            </div>

            {spotifyTrack && (
              <div className="hero-now-playing">
                NOW PLAYING · {spotifyTrack.name} —{" "}
                {spotifyTrack.artists}
              </div>
            )}
          </div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 1,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <HeroArtwork spotifyTrack={spotifyTrack} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* =========================================
   WORLD CARD
========================================= */

function WorldCard({ world, index }) {
  const handleOpen = () => openWorld(world);

  return (
    <motion.article
      className={`world-card ${world.className}`}
      role="button"
      tabIndex={0}
      aria-label={`Open ${world.name} experience`}
      onClick={handleOpen}
      onKeyDown={(event) => {
        if (
          event.key === "Enter" ||
          event.key === " "
        ) {
          event.preventDefault();
          handleOpen();
        }
      }}
      style={{ cursor: "pointer" }}
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.7,
        delay: (index % 2) * 0.12,
      }}
      whileHover={{ y: -7 }}
    >
      <div className="world-art">
        <span className="world-number">
          {world.number}
        </span>

        {world.className === "archive" && (
          <div className="archive-art">
            <div className="archive-paper">
              <span>MEMORIES</span>
              <strong>
                COLLECTED
                <br />
                IN SOUND.
              </strong>
              <small>VOL. 001 — ARTILIC</small>
            </div>

            <div className="archive-stamp">A</div>
          </div>
        )}

        {world.className === "vinyl" && (
          <div className="vinyl-art">
            <motion.div
              className="record"
              whileHover={{ rotate: 360 }}
              transition={{
                duration: 3,
                ease: "linear",
              }}
            >
              <div className="record-label" />
            </motion.div>

            <div className="vinyl-sleeve">
              SIDE
              <br />
              A.
            </div>
          </div>
        )}

        {world.className === "after-hours" && (
          <div className="night-art">
            <span className="night-type">02:47</span>
            <div className="night-glow" />
            <span className="night-bottom">
              SOMEWHERE, AFTER DARK.
            </span>
          </div>
        )}

        {world.className === "y2k" && (
          <div className="y2k-art">
            <motion.div
              className="chrome-orb"
              animate={{ rotate: 360 }}
              transition={{
                duration: 18,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            <span>
              FREQUENCY
              <br />
              UNKNOWN
            </span>

            <small>2000 / 20XX</small>
          </div>
        )}

        {world.className === "soft" && (
          <div className="soft-art">
            <div className="soft-circle" />
            <span>
              somewhere
              <br />
              in a dream.
            </span>
          </div>
        )}

        {world.className === "freestyle" && (
          <div className="free-art">
            <motion.div
              className="free-shape shape-one"
              animate={{
                rotate: 360,
                scale: [1, 1.12, 1],
              }}
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            <motion.div
              className="free-shape shape-two"
              animate={{ rotate: -360 }}
              transition={{
                duration: 16,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            <span>
              NO RULES.
              <br />
              JUST FEEL.
            </span>
          </div>
        )}

        {world.className === "hinglish" && (
          <div className="hinglish-card-art">
            <span className="hinglish-card-kicker">
              A LITTLE LOST IN
            </span>

            <strong>
              आ<span>IRONIC</span>
            </strong>

            <span className="hinglish-card-caption">
              ENGLISH × हिंदी
            </span>

            <div className="hinglish-card-orbit" />
          </div>
        )}

        <div className="world-hover">
          <span>DISCOVER EXPERIENCE</span>
          <ArrowUpRight size={22} />
        </div>
      </div>

      <div className="world-info">
        <div>
          <span className="world-category">
            {world.category}
          </span>

          <h3>{world.name}</h3>
          <p>{world.description}</p>
        </div>

        <span className="world-arrow">
          <ArrowUpRight size={19} />
        </span>
      </div>
    </motion.article>
  );
}

/* =========================================
   WORLDS SECTION
========================================= */

function Worlds() {
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 85%", "end 35%"],
  });

  const fillStop = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", "100%"]
  );

  const fillGradient = useMotionTemplate`
    linear-gradient(
      to bottom,
      #b6ff6b 0%,
      #b6ff6b ${fillStop},
      #777777 ${fillStop},
      #777777 100%
    )
  `;

  return (
    <section
      className="worlds-section"
      id="worlds"
      ref={sectionRef}
    >
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">
            01 — THE COLLECTION
          </span>

          <h2>
            Choose your{" "}
            <span
              className="universe-scroll-fill"
              style={{
                backgroundImage: fillGradient,
                backgroundRepeat: "no-repeat",
                backgroundSize: "100% 100%",
                backgroundPosition: "top",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                WebkitTextFillColor: "transparent",
                WebkitTextStroke:
                  "1px rgba(182,255,107,0.65)",
              }}
            >
              universe.
            </span>
          </h2>
        </div>

        <p>
          Different moods. Different dimensions.
          One place to experience them all.
        </p>
      </div>

      <div className="worlds-grid">
        {worlds.map((world, index) => (
          <WorldCard
            key={world.number}
            world={world}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}

/* =========================================
   ABOUT
========================================= */

function About() {
  return (
    <section className="about-section" id="about">
      <span className="section-eyebrow">
        02 — THE IDEA
      </span>

      <motion.h2
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
      >
        Don't just listen.
        <br />
        <span>Live inside it.</span>
      </motion.h2>

      <div className="about-bottom">
        <div className="about-symbol">
          <Sparkles size={22} />
        </div>

        <p>
          Artilic is an independent exploration of what happens
          when music meets design, motion and imagination.
          Every visual experience is another interpretation
          of the way music makes us feel.
        </p>
      </div>
    </section>
  );
}

/* =========================================
   FOOTER
========================================= */

function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer-top">
        <div>
          <a href="#top" className="brand footer-brand">
            artilic<span>.</span>
          </a>

          <p>THE VISUAL SIDE OF MUSIC.</p>
        </div>

        <a href="#top" className="back-top">
          BACK TO TOP <ArrowUpRight size={16} />
        </a>
      </div>

      <div className="footer-bottom">
        <span>
          © 2026 ARTILIC. AN INDEPENDENT CREATIVE PROJECT.
        </span>

        <span>MADE FOR THE LOVE OF MUSIC.</span>
      </div>
    </footer>
  );
}

/* =========================================
   MAIN APP + SPOTIFY
========================================= */

export default function App() {
  const [spotifyConnected, setSpotifyConnected] = useState(false);
  const [spotifyTrack, setSpotifyTrack] = useState(null);
  const [spotifyLoading, setSpotifyLoading] = useState(false);
  const [spotifyError, setSpotifyError] = useState("");

  /* Spotify callback */

  useEffect(() => {
    if (window.location.pathname !== "/callback") {
      setSpotifyConnected(hasSpotifySession());
      return;
    }

    let cancelled = false;

    async function finishLogin() {
      setSpotifyLoading(true);
      setSpotifyError("");

      try {
        const connected = await completeSpotifyCallback();

        if (!cancelled && connected) {
          setSpotifyConnected(true);
        }
      } catch (error) {
        if (!cancelled) {
          setSpotifyError(error.message);

          window.history.replaceState(
            {},
            document.title,
            "/"
          );
        }
      } finally {
        if (!cancelled) {
          setSpotifyLoading(false);
        }
      }
    }

    finishLogin();

    return () => {
      cancelled = true;
    };
  }, []);

  /* Spotify playback polling */

  useEffect(() => {
    if (!spotifyConnected) return;

    let cancelled = false;
    let inFlight = false;

    const fetchPlayback = async () => {
      if (cancelled || inFlight) return;
      if (document.visibilityState === "hidden") return;

      inFlight = true;

      try {
        const playback = await getSpotifyPlayback();

        if (!cancelled) {
          setSpotifyTrack(playback);
          setSpotifyError("");
        }
      } catch (error) {
        if (!cancelled) {
          setSpotifyError(error.message);
          setSpotifyConnected(hasSpotifySession());
        }
      } finally {
        inFlight = false;
      }
    };

    fetchPlayback();

    const timer = window.setInterval(
      fetchPlayback,
      5000
    );

    const handleVisible = () => {
      if (document.visibilityState === "visible") {
        fetchPlayback();
      }
    };

    const handleFocus = () => fetchPlayback();

    document.addEventListener(
      "visibilitychange",
      handleVisible
    );

    window.addEventListener("focus", handleFocus);

    return () => {
      cancelled = true;

      window.clearInterval(timer);

      document.removeEventListener(
        "visibilitychange",
        handleVisible
      );

      window.removeEventListener(
        "focus",
        handleFocus
      );
    };
  }, [spotifyConnected]);

  /* Spotify actions */

  const handleConnectSpotify = async () => {
    setSpotifyError("");
    setSpotifyLoading(true);

    try {
      await connectSpotify();
    } catch (error) {
      setSpotifyError(error.message);
      setSpotifyLoading(false);
    }
  };

  const handleDisconnectSpotify = () => {
    disconnectSpotify();
    setSpotifyConnected(false);
    setSpotifyTrack(null);
    setSpotifyError("");
    setSpotifyLoading(false);
  };

  /* Homepage */

  return (
    <main id="top">
      <style>
        {`
          .outline-word {
            transition:
              color 280ms ease,
              -webkit-text-stroke 280ms ease,
              text-shadow 280ms ease;
          }

          .outline-word:hover {
            color: #b6ff6b;
            -webkit-text-stroke: 1px #b6ff6b;
            text-shadow: 0 0 28px rgba(182, 255, 107, 0.22);
          }
        `}
      </style>

      <Navbar spotifyError={spotifyError} />

      <Hero
        spotifyTrack={spotifyTrack}
        spotifyConnected={spotifyConnected}
        spotifyLoading={spotifyLoading}
        onConnect={handleConnectSpotify}
        onDisconnect={handleDisconnectSpotify}
      />

      <Worlds />

      <About />

      <Footer />

      <Experience
        spotifyConnected={spotifyConnected}
        spotifyTrack={spotifyTrack}
        onDisconnectSpotify={handleDisconnectSpotify}
      />
    </main>
  );
}
