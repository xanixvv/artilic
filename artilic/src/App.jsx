
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  Sparkles,
  Music2,
  Check,
  LogOut,
} from "lucide-react";

import Experience from "./Experience";

import {
  connectSpotify,
  completeSpotifyCallback,
  disconnectSpotify,
  getSpotifyPlayback,
  hasSpotifySession,
} from "./spotify";

const worlds = [
  {
    number: "01",
    name: "The Archive",
    description: "A collection of memories, fragments and moments.",
    category: "EDITORIAL / COLLAGE",
    className: "archive",
  },
  {
    number: "02",
    name: "Vinyl Room",
    description: "Where music feels like it used to.",
    category: "ANALOG / RETRO",
    className: "vinyl",
  },
  {
    number: "03",
    name: "After Hours",
    description: "For the songs that only make sense at night.",
    category: "CINEMATIC / DARK",
    className: "after-hours",
  },
  {
    number: "04",
    name: "Y2K Frequency",
    description: "A little distortion never hurt anybody.",
    category: "DIGITAL / FUTURISTIC",
    className: "y2k",
  },
  {
    number: "05",
    name: "Soft Focus",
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
];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

/* =========================================
   NAVBAR
========================================= */

function Navbar({
  spotifyConnected,
  spotifyTrack,
  spotifyLoading,
  spotifyError,
  onConnect,
  onDisconnect,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <a href="#" className="brand" onClick={closeMenu}>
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
        {spotifyConnected ? (
          <div className="spotify-nav-connected">
            <span className="spotify-nav-dot" />

            <span className="spotify-nav-label">
              SPOTIFY CONNECTED
            </span>

            <button
              className="spotify-nav-disconnect"
              onClick={onDisconnect}
              title="Disconnect Spotify"
              aria-label="Disconnect Spotify"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button
            className="spotify-nav-connect"
            onClick={onConnect}
            disabled={spotifyLoading}
          >
            <Music2 size={15} />

            <span>
              {spotifyLoading ? "CONNECTING..." : "CONNECT SPOTIFY"}
            </span>
          </button>
        )}

        <a href="#worlds" className="nav-cta">
          Enter Artilic <ArrowUpRight size={15} />
        </a>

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
  const [pointer, setPointer] = useState({
    x: 0,
    y: 0,
    active: false,
  });

  const handleSpherePointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();

    const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    const y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;

    setPointer({
      x: Math.max(-1, Math.min(1, x)),
      y: Math.max(-1, Math.min(1, y)),
      active: true,
    });
  };

  const resetSpherePointer = () => {
    setPointer({ x: 0, y: 0, active: false });
  };

  const sphereBorderRadius = pointer.active
    ? `${42 - pointer.y * 5}% ${58 + pointer.y * 5}% ${
        55 + pointer.x * 5
      }% ${45 - pointer.x * 5}% / ${43 + pointer.x * 4}% ${
        44 - pointer.x * 4
      }% ${56 - pointer.y * 4}% ${57 + pointer.y * 4}%`
    : "42% 58% 55% 45% / 43% 44% 56% 57%";

  return (
    <div className="hero-artwork">
      {/* OUTER RING ONE */}
      <motion.div
        className="art-orbit orbit-one"
        initial={false}
        whileHover={{
          scale: 1.075,
          rotate: 7,
          opacity: 0.82,
        }}
        transition={{
          scale: {
            type: "spring",
            stiffness: 115,
            damping: 15,
          },
          rotate: {
            duration: 0.85,
            ease: [0.22, 1, 0.36, 1],
          },
          opacity: {
            duration: 0.45,
          },
        }}
      />

      {/* OUTER RING TWO */}
      <motion.div
        className="art-orbit orbit-two"
        initial={false}
        whileHover={{
          scale: 0.84,
          rotate: 52,
          opacity: 1,
        }}
        transition={{
          scale: {
            type: "spring",
            stiffness: 90,
            damping: 13,
          },
          rotate: {
            duration: 1.15,
            ease: [0.16, 1, 0.3, 1],
          },
          opacity: {
            duration: 0.6,
          },
        }}
      />

      {/* SLOWLY ROTATING SPHERE WRAPPER */}
      <motion.div
        className="art-sphere-wrap"
        animate={{
          rotate: 360,
          y: [0, -5, 0, 3, 0],
        }}
        transition={{
          rotate: {
            duration: 48,
            repeat: Infinity,
            ease: "linear",
          },
          y: {
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
      >
        {/* WATERY SPHERE */}
        <motion.div
          className="art-sphere"
          onPointerEnter={() =>
            setPointer((current) => ({
              ...current,
              active: true,
            }))
          }
          onPointerMove={handleSpherePointerMove}
          onPointerLeave={resetSpherePointer}
          animate={{
            scaleX: pointer.active ? 1 + pointer.x * 0.105 : 1,
            scaleY: pointer.active ? 1 - pointer.x * 0.055 : 1,
            rotate: pointer.active ? pointer.x * 5 : 0,
            borderRadius: sphereBorderRadius,
          }}
          transition={{
            type: "spring",
            stiffness: 145,
            damping: 17,
            mass: 0.72,
          }}
          style={{
            transformOrigin: "center",
          }}
        >
          {/* MOVING LIGHT REFLECTION */}
          <motion.div
            className="sphere-highlight"
            animate={{
              x: pointer.active ? pointer.x * 13 : 0,
              y: pointer.active ? pointer.y * 10 : 0,
              scale: pointer.active ? 1.08 : 1,
            }}
            transition={{
              type: "spring",
              stiffness: 110,
              damping: 18,
            }}
          />

          <div className="sphere-shadow" />
        </motion.div>
      </motion.div>

      {/* NOW PLAYING CARD */}
      <motion.div
        className="floating-note note-one"
        animate={{
          y: [0, -13, 0],
          rotate: [-5, -2, -5],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <span className="note-label">
          {spotifyTrack ? "NOW PLAYING" : "YOUR SOUNDTRACK"}
        </span>

        <span className="note-song">
          {spotifyTrack?.name || "A different world."}
        </span>

        <span className="note-sub">
          {spotifyTrack?.artists || "01 — THE EXPERIENCE"}
        </span>
      </motion.div>

      {/* VISUAL FREQUENCY CARD */}
      <motion.div
        className="floating-note note-two"
        animate={{
          y: [0, 12, 0],
          rotate: [4, 7, 4],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <span className="note-label">
          VISUAL FREQUENCY
        </span>

        <div className="mini-bars">
          {[18, 30, 12, 38, 24, 42, 15, 31, 20, 36, 13].map(
            (h, i) => (
              <motion.span
                key={i}
                animate={{
                  height: [h, h * 0.45, h],
                }}
                transition={{
                  duration: 0.9 + i * 0.08,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            )
          )}
        </div>
      </motion.div>

      {/* CAPTION */}
      <motion.div
        className="art-caption"
        animate={{
          opacity: [0.45, 0.9, 0.45],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
        }}
      >
        SOUND IN FORM
      </motion.div>

      <div className="art-index">
        FIG. 001 — ARTILIC
      </div>
    </div>
  );
}


/* =========================================
   HERO
========================================= */

function Hero({ spotifyTrack }) {
  return (
    <section className="hero">
      <div className="hero-grid" />

      <div className="hero-topline">
        <span>AN EXPERIMENT IN MUSIC & VISUALS</span>
        <span>EST. 2026 — INDEPENDENT CREATIVE PROJECT</span>
      </div>

      <div className="hero-main">
        <motion.div
          className="hero-copy"
          initial="hidden"
          animate="visible"
          variants={{
            visible: {
              transition: {
                staggerChildren: 0.15,
              },
            },
          }}
        >
          <motion.div variants={fadeUp} className="eyebrow">
            <span className="live-dot" />
            MUSIC, REIMAGINED.
          </motion.div>

          <motion.h1 variants={fadeUp}>
            Every song
            <br />
            has a <span className="outline-word">world.</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="hero-description">
            Music is more than something you hear.
            Explore a visual universe built around the
            feeling, the rhythm and the words.
          </motion.p>

          <motion.div variants={fadeUp} className="hero-actions">
            <a href="#worlds" className="button-primary">
              Explore the worlds <ArrowUpRight size={17} />
            </a>

            <a href="#about" className="button-text">
              Discover Artilic <ArrowRight size={16} />
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{
            opacity: 0,
            scale: 0.85,
            rotate: 5,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            rotate: 0,
          }}
          transition={{
            duration: 1.5,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          <HeroArtwork spotifyTrack={spotifyTrack} />
        </motion.div>
      </div>

      <div className="hero-bottom">
        <span>ANOTHER WAY TO EXPERIENCE MUSIC.</span>

        <a href="#worlds">
          SCROLL TO EXPLORE <ArrowDown size={14} />
        </a>

        <span>01 / 06</span>
      </div>
    </section>
  );
}

/* =========================================
   WORLD CARDS
========================================= */

function WorldCard({ world, index }) {
  const openWorld = () => {
    window.dispatchEvent(
      new CustomEvent("artilic:open-world", {
        detail: world,
      })
    );
  };

  return (
    <motion.article
      className={`world-card ${world.className}`}
      role="button"
      tabIndex={0}
      aria-label={`Open ${world.name} experience`}
      onClick={openWorld}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openWorld();
        }
      }}
      style={{ cursor: "pointer" }}
      initial={{
        opacity: 0,
        y: 35,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: 0.7,
        delay: (index % 2) * 0.12,
      }}
      whileHover={{ y: -7 }}
    >
      <div className="world-art">
        <span className="world-number">{world.number}</span>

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

        <div className="world-hover">
          <span>DISCOVER EXPERIENCE</span>
          <ArrowUpRight size={22} />
        </div>
      </div>

      <div className="world-info">
        <div>
          <span className="world-category">{world.category}</span>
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

function Worlds() {
  return (
    <section className="worlds-section" id="worlds">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">01 — THE COLLECTION</span>
          <h2>
            Choose your <span>universe.</span>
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
      <span className="section-eyebrow">02 — THE IDEA</span>

      <motion.h2
        initial={{
          opacity: 0,
          y: 35,
        }}
        whileInView={{
          opacity: 1,
          y: 0,
        }}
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
          <a href="#" className="brand footer-brand">
            artilic<span>.</span>
          </a>

          <p>THE VISUAL SIDE OF MUSIC.</p>
        </div>

        <a href="#top" className="back-top">
          BACK TO TOP <ArrowUpRight size={16} />
        </a>
      </div>

      <div className="footer-bottom">
        <span>© 2026 ARTILIC. AN INDEPENDENT CREATIVE PROJECT.</span>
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

  // Restore an existing Spotify session or process login callback.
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

  // Keep the currently playing Spotify track updated.
  useEffect(() => {
    if (!spotifyConnected) return;

    let cancelled = false;

    const fetchPlayback = async () => {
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
      }
    };

    fetchPlayback();

    const timer = window.setInterval(fetchPlayback, 5000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [spotifyConnected]);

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

  return (
    <main id="top">
      <Navbar
        spotifyConnected={spotifyConnected}
        spotifyTrack={spotifyTrack}
        spotifyLoading={spotifyLoading}
        spotifyError={spotifyError}
        onConnect={handleConnectSpotify}
        onDisconnect={handleDisconnectSpotify}
      />

      <Hero spotifyTrack={spotifyTrack} />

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
