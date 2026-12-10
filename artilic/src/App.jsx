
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
  Disc3,
  Headphones,
  Radio,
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
   GLOBAL HOMEPAGE STYLING
========================================= */

function HomepageStyles() {
  return (
    <style>{`
      .artilic-home {
        --artilic-accent: #b6ff6b;
        --artilic-bg: #090a09;
        --artilic-muted: #92958e;
        --artilic-glass: rgba(255,255,255,.055);
        --artilic-border: rgba(255,255,255,.13);
        overflow: hidden;
      }

      /* HERO */

      .artilic-home .hero {
        position: relative;
        isolation: isolate;
        min-height: 760px;
        overflow: hidden;
      }

      .artilic-home .hero::before {
        content: "";
        position: absolute;
        z-index: -1;
        width: 680px;
        height: 680px;
        top: 3%;
        right: -12%;
        border-radius: 50%;
        background: radial-gradient(
          circle,
          rgba(182,255,107,.085),
          rgba(182,255,107,.025) 38%,
          transparent 70%
        );
        pointer-events: none;
      }

      .artilic-home .hero-grid {
        width: min(1440px, 100%);
        margin: 0 auto;
        padding: 30px 6.5% 100px;
      }

      .artilic-home .hero-topline {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        padding: 18px 0 22px;
        border-bottom: 1px solid rgba(255,255,255,.12);
        color: rgba(255,255,255,.47);
        font-size: 9px;
        letter-spacing: .19em;
      }

      .artilic-home .hero-main {
        display: grid;
        grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr);
        align-items: center;
        gap: clamp(25px, 5vw, 85px);
        min-height: 590px;
        padding-top: 45px;
      }

      .artilic-home .hero-copy {
        position: relative;
        z-index: 2;
        padding: 30px 0;
      }

      .artilic-home .hero-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 11px;
        color: var(--artilic-accent);
        font-size: 10px;
        letter-spacing: .22em;
        margin-bottom: 30px;
      }

      .artilic-home .hero-eyebrow::before {
        content: "";
        width: 23px;
        height: 1px;
        background: var(--artilic-accent);
      }

      .artilic-home .hero-copy h1 {
        margin: 0;
        max-width: 720px;
        font-size: clamp(65px, 8.2vw, 125px);
        line-height: .88;
        letter-spacing: -.085em;
        font-weight: 800;
        color: #f3f1e9;
      }

      .artilic-home .hero-copy h1 span {
        display: inline-block;
        color: var(--artilic-accent);
        -webkit-text-stroke: 0;
        text-shadow: 0 0 50px rgba(182,255,107,.11);
      }

      .artilic-home .hero-copy > p {
        color: rgba(242,241,233,.58);
        font-size: 15px;
        line-height: 1.9;
        margin: 30px 0 32px;
      }

      .artilic-home .hero-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 13px;
      }

      .artilic-home .button-primary {
        display: inline-flex;
        align-items: center;
        gap: 25px;
        padding: 15px 20px;
        background: var(--artilic-accent);
        color: #10120d;
        border-radius: 3px;
        text-decoration: none;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: .04em;
        transition: transform .25s ease, box-shadow .25s ease;
      }

      .artilic-home .button-primary:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 35px rgba(182,255,107,.17);
      }

      /* GLASS SPOTIFY CONTROL */

      .artilic-home .spotify-glass-control {
        min-height: 48px;
        display: inline-flex;
        align-items: center;
        gap: 11px;
        padding: 8px 15px;
        color: #f5f4ef;
        border: 1px solid rgba(255,255,255,.17);
        border-radius: 5px;
        background:
          linear-gradient(135deg, rgba(255,255,255,.105), rgba(255,255,255,.025));
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,.1),
          0 8px 28px rgba(0,0,0,.17);
        font-size: 11px;
        letter-spacing: .035em;
        cursor: pointer;
        transition: .25s ease;
      }

      .artilic-home .spotify-glass-control:hover:not(:disabled) {
        border-color: rgba(182,255,107,.5);
        background: rgba(182,255,107,.09);
        transform: translateY(-2px);
      }

      .artilic-home .spotify-glass-control:disabled {
        opacity: .65;
        cursor: wait;
      }

      .artilic-home .spotify-control-icon {
        width: 27px;
        height: 27px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: rgba(255,255,255,.09);
      }

      .artilic-home .spotify-control-dot {
        width: 7px;
        height: 7px;
        flex-shrink: 0;
        border-radius: 50%;
        background: #777;
      }

      .artilic-home .spotify-glass-control.is-connected .spotify-control-dot {
        background: var(--artilic-accent);
        box-shadow: 0 0 11px rgba(182,255,107,.65);
      }

      .artilic-home .spotify-control-label {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 3px;
      }

      .artilic-home .spotify-control-label strong {
        font-size: 11px;
        font-weight: 600;
      }

      .artilic-home .spotify-control-label small {
        color: rgba(255,255,255,.42);
        font-size: 8px;
        letter-spacing: .12em;
      }

      .artilic-home .spotify-inline-error {
        max-width: 390px;
        margin-top: 17px;
        padding: 10px 13px;
        border: 1px solid rgba(255,110,110,.2);
        background: rgba(255,80,80,.055);
        color: #ffaaaa;
        font-size: 11px;
        line-height: 1.6;
      }

      .artilic-home .hero-now-playing {
        margin-top: 25px;
        color: rgba(255,255,255,.47);
        font-size: 9px;
        letter-spacing: .1em;
        line-height: 1.8;
      }

      /* ALBUM GLASS COMPOSITION */

      .artilic-home .hero-visual {
        min-width: 0;
        width: 100%;
        display: flex;
        justify-content: flex-end;
        perspective: 1200px;
      }

      .artilic-home .music-folder-artwork {
        position: relative;
        width: min(100%, 590px);
        min-height: 490px;
        padding: 24px;
        overflow: hidden;
        border: 1px solid rgba(255,255,255,.17);
        border-radius: 12px;
        background:
          radial-gradient(ellipse at 75% 12%, rgba(182,255,107,.13), transparent 45%),
          linear-gradient(145deg, rgba(255,255,255,.105), rgba(255,255,255,.025) 45%, rgba(255,255,255,.055));
        backdrop-filter: blur(26px);
        -webkit-backdrop-filter: blur(26px);
        box-shadow:
          0 35px 90px rgba(0,0,0,.38),
          inset 0 1px 0 rgba(255,255,255,.16),
          inset 0 -1px 0 rgba(255,255,255,.035);
        transform-style: preserve-3d;
        transition: border-color .4s ease, box-shadow .4s ease;
      }

      .artilic-home .music-folder-artwork::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background: linear-gradient(
          120deg,
          transparent 20%,
          rgba(255,255,255,.045) 42%,
          transparent 57%
        );
        transform: translateX(-100%);
        transition: transform 1.1s ease;
      }

      .artilic-home .music-folder-artwork.folder-expanded::before {
        transform: translateX(100%);
      }

      .artilic-home .music-folder-artwork.folder-expanded {
        border-color: rgba(182,255,107,.32);
        box-shadow:
          0 40px 100px rgba(0,0,0,.45),
          0 0 45px rgba(182,255,107,.055),
          inset 0 1px 0 rgba(255,255,255,.2);
      }

      .artilic-home .music-folder-heading {
        position: relative;
        z-index: 3;
        display: flex;
        justify-content: space-between;
        gap: 12px;
        color: rgba(255,255,255,.47);
        font-size: 8px;
        letter-spacing: .19em;
      }

      .artilic-home .music-folder-kicker {
        color: var(--artilic-accent);
      }

      .artilic-home .music-folder-trigger {
        position: relative;
        display: block;
        width: 100%;
        min-height: 310px;
        margin: 17px 0 0;
        padding: 0;
        overflow: visible;
        border: 0;
        background: transparent;
        color: inherit;
        cursor: pointer;
        text-align: left;
      }

      .artilic-home .music-folder-tab {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 15;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        border: 1px solid rgba(255,255,255,.16);
        border-bottom: 0;
        border-radius: 5px 5px 0 0;
        background: rgba(255,255,255,.07);
        color: rgba(255,255,255,.74);
        font-size: 8px;
        letter-spacing: .14em;
      }

      .artilic-home .music-folder-cards {
        position: absolute;
        inset: 35px 0 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        transform-style: preserve-3d;
      }

      .artilic-home .music-folder-card {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 154px;
        height: 204px;
        margin-left: -77px;
        margin-top: -102px;
        overflow: hidden;
        border: 1px solid rgba(255,255,255,.22);
        border-radius: 5px;
        background-color: #242720;
        background-size: cover;
        background-position: center;
        box-shadow:
          0 18px 38px rgba(0,0,0,.4),
          inset 0 1px 0 rgba(255,255,255,.2);
        transform-style: preserve-3d;
        will-change: transform;
      }

      .artilic-home .music-folder-card:not(.music-folder-current)::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, transparent 38%, rgba(0,0,0,.82));
      }

      .artilic-home .folder-card-index,
      .artilic-home .folder-card-title,
      .artilic-home .folder-card-artist {
        position: absolute;
        z-index: 2;
        left: 11px;
        right: 11px;
        color: white;
        text-shadow: 0 2px 8px rgba(0,0,0,.6);
      }

      .artilic-home .folder-card-index {
        top: 10px;
        font-size: 9px;
        letter-spacing: .1em;
      }

      .artilic-home .folder-card-title {
        bottom: 27px;
        font-size: 11px;
        font-weight: 700;
        line-height: 1.3;
      }

      .artilic-home .folder-card-artist {
        bottom: 11px;
        color: rgba(255,255,255,.7);
        font-size: 8px;
      }

      .artilic-home .music-folder-current {
        display: flex;
        flex-direction: column;
        width: 178px;
        height: 244px;
        margin-left: -89px;
        margin-top: -122px;
        padding: 8px;
        border-color: rgba(255,255,255,.35);
        background: rgba(24,26,22,.94);
        box-shadow:
          0 25px 60px rgba(0,0,0,.48),
          0 0 30px rgba(182,255,107,.07),
          inset 0 1px 0 rgba(255,255,255,.2);
      }

      .artilic-home .folder-current-cover {
        position: relative;
        display: grid;
        flex: 1;
        min-height: 0;
        place-items: center;
        overflow: hidden;
        border-radius: 2px;
        background:
          radial-gradient(circle at 50% 40%, rgba(182,255,107,.25), transparent 45%),
          linear-gradient(145deg, #41473b, #161915);
        color: rgba(255,255,255,.75);
      }

      .artilic-home .folder-current-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 10px 3px 4px;
      }

      .artilic-home .folder-current-label {
        color: var(--artilic-accent);
        font-size: 7px;
        letter-spacing: .16em;
      }

      .artilic-home .folder-current-info strong {
        overflow: hidden;
        color: #fff;
        font-size: 11px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .artilic-home .folder-current-info small {
        overflow: hidden;
        color: rgba(255,255,255,.48);
        font-size: 9px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .artilic-home .music-folder-hint {
        position: absolute;
        right: 0;
        bottom: 0;
        color: rgba(255,255,255,.4);
        font-size: 7px;
        letter-spacing: .14em;
      }

      /* PLAYER DOCK */

      .artilic-home .glass-player-dock {
        position: relative;
        z-index: 4;
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 65px;
        padding: 10px 12px;
        border: 1px solid rgba(255,255,255,.14);
        border-radius: 6px;
        background: rgba(255,255,255,.065);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,.1),
          0 10px 30px rgba(0,0,0,.15);
      }

      .artilic-home .glass-player-art {
        display: grid;
        flex-shrink: 0;
        width: 42px;
        height: 42px;
        overflow: hidden;
        place-items: center;
        border-radius: 3px;
        background: rgba(255,255,255,.08);
        color: var(--artilic-accent);
      }

      .artilic-home .glass-player-art img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .artilic-home .glass-player-info {
        display: flex;
        flex: 1;
        min-width: 0;
        flex-direction: column;
        gap: 5px;
      }

      .artilic-home .glass-player-info strong {
        overflow: hidden;
        color: #f5f4ef;
        font-size: 10px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .artilic-home .glass-player-info span {
        overflow: hidden;
        color: rgba(255,255,255,.45);
        font-size: 9px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .artilic-home .glass-player-wave {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 3px;
        width: 44px;
        height: 32px;
      }

      .artilic-home .glass-player-wave span {
        width: 3px;
        min-height: 4px;
        border-radius: 4px;
        background: var(--artilic-accent);
      }

      .artilic-home .glass-player-status {
        color: var(--artilic-accent);
        font-size: 7px;
        letter-spacing: .13em;
      }

      .artilic-home .music-folder-caption {
        position: relative;
        z-index: 2;
        display: flex;
        justify-content: space-between;
        gap: 12px;
        margin-top: 17px;
        color: rgba(255,255,255,.38);
        font-size: 7px;
        letter-spacing: .15em;
      }

      /* NAVBAR */

      .artilic-home .navbar {
        position: relative;
        z-index: 30;
      }

      .artilic-home .nav-right {
        display: flex;
        align-items: center;
      }

      /* WORLDS TEXT REVEAL */

      .artilic-home .universe-scroll-fill {
        position: relative;
        display: inline-block;
        color: #777;
        -webkit-text-fill-color: #777;
        -webkit-text-stroke: 0;
        white-space: nowrap;
      }

      .artilic-home .universe-scroll-fill .universe-green-layer {
        position: absolute;
        inset: 0;
        color: var(--artilic-accent);
        -webkit-text-fill-color: var(--artilic-accent);
        -webkit-text-stroke: 0;
        white-space: nowrap;
        pointer-events: none;
        will-change: clip-path;
      }

      /* WORLD CARD DETAILS */

      .artilic-home .world-card {
        transition: border-color .3s ease, box-shadow .3s ease;
      }

      .artilic-home .world-card:hover {
        border-color: rgba(182,255,107,.28);
        box-shadow: 0 20px 50px rgba(0,0,0,.2);
      }

      .artilic-home .vinyl-sleeve {
        letter-spacing: .1em;
      }

      /* RESPONSIVE */

      @media (max-width: 950px) {
        .artilic-home .hero-grid {
          padding-right: 5%;
          padding-left: 5%;
        }

        .artilic-home .hero-main {
          grid-template-columns: 1fr;
          gap: 35px;
          padding-top: 65px;
        }

        .artilic-home .hero-copy {
          padding-bottom: 0;
        }

        .artilic-home .hero-copy h1 {
          font-size: clamp(68px, 12vw, 110px);
        }

        .artilic-home .hero-visual {
          justify-content: center;
        }

        .artilic-home .music-folder-artwork {
          width: min(100%, 620px);
        }
      }

      @media (max-width: 600px) {
        .artilic-home .hero {
          min-height: auto;
        }

        .artilic-home .hero-grid {
          padding: 15px 5% 70px;
        }

        .artilic-home .hero-topline {
          font-size: 7px;
          letter-spacing: .1em;
        }

        .artilic-home .hero-topline span:last-child {
          text-align: right;
        }

        .artilic-home .hero-main {
          padding-top: 55px;
          gap: 40px;
        }

        .artilic-home .hero-copy h1 {
          font-size: clamp(59px, 14vw, 85px);
        }

        .artilic-home .hero-copy > p {
          font-size: 13px;
        }

        .artilic-home .music-folder-artwork {
          min-height: 420px;
          padding: 17px;
        }

        .artilic-home .music-folder-trigger {
          min-height: 270px;
        }

        .artilic-home .music-folder-card {
          width: 125px;
          height: 170px;
          margin-left: -62px;
          margin-top: -85px;
        }

        .artilic-home .music-folder-current {
          width: 148px;
          height: 210px;
          margin-left: -74px;
          margin-top: -105px;
        }

        .artilic-home .glass-player-dock {
          gap: 8px;
          padding: 8px;
        }

        .artilic-home .glass-player-status {
          display: none;
        }

        .artilic-home .music-folder-caption {
          font-size: 6px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .artilic-home *,
        .artilic-home *::before,
        .artilic-home *::after {
          scroll-behavior: auto !important;
          animation-duration: .01ms !important;
          transition-duration: .01ms !important;
        }
      }
    `}</style>
  );
}

/* =========================================
   NAVBAR
========================================= */

function Navbar() {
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
          onClick={() => setMenuOpen((value) => !value)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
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
              )}&entity=album&limit=25`
            );

            if (!response.ok) return [];

            const data = await response.json();

            return (data.results || [])
              .filter(
                (album) =>
                  album.artistName
                    ?.toLowerCase()
                    .includes(artist.toLowerCase()) &&
                  album.artworkUrl100
              )
              .slice(0, 4);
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

        setAlbumCovers(shuffled.slice(0, 8));
      } catch (error) {
        console.error("Album artwork loading error:", error);
      }
    }

    loadAlbumCovers();

    return () => {
      cancelled = true;
    };
  }, []);

  const featuredAlbum = albumCovers[0];

  const currentTitle =
    spotifyTrack?.name ||
    featuredAlbum?.collectionName ||
    "Your soundtrack";

  const currentArtist =
    spotifyTrack?.artists ||
    featuredAlbum?.artistName ||
    "A world of your own";

  const currentImage =
    spotifyTrack?.image ||
    featuredAlbum?.artworkUrl100?.replace(
      "100x100bb",
      "600x600bb"
    );

  const recommendations = albumCovers
    .filter(
      (album) =>
        spotifyTrack ||
        album.collectionId !== featuredAlbum?.collectionId
    )
    .slice(0, 4)
    .map((album, index) => ({
      title: album.collectionName,
      artist: album.artistName,
      image: album.artworkUrl100?.replace(
        "100x100bb",
        "600x600bb"
      ),
      tone: `folder-card-${index + 1}`,
    }));

  const isPlaying = Boolean(spotifyTrack?.is_playing);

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
              key={`${song.title}-${song.artist}`}
              className={`music-folder-card ${song.tone}`}
              animate={{
                x: expanded
                  ? (index - 1.5) * 88
                  : (index - 1.5) * 37,

                y: expanded
                  ? index % 2
                    ? 12
                    : -12
                  : index % 2
                    ? 5
                    : -5,

                rotate: expanded
                  ? (index - 1.5) * 10
                  : (index - 1.5) * 6,

                scale: expanded ? 1 : 0.94,
              }}
              transition={{
                type: "spring",
                stiffness: 125,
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
              y: expanded ? -18 : -5,
              rotate: 0,
              scale: expanded ? 1.09 : 1,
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
                  ? "SPOTIFY / NOW PLAYING"
                  : "ARTILIC / FEATURED ALBUM"}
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
                  height: isPlaying
                    ? [height, height * 0.4, height]
                    : [5, 7, 5],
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
          {isPlaying
            ? "LIVE"
            : spotifyTrack
              ? "PAUSED"
              : "FEATURED"}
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
  spotifyError,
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
            <motion.span
              className="hero-eyebrow"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              A NEW DIMENSION OF LISTENING
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 1,
                delay: 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              MUSIC.
              <br />
              <span>MANY WORLDS.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              Every song has a world.
              <br />
              Step inside yours.
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45 }}
            >
              <a href="#worlds" className="button-primary">
                Explore the worlds
                <ArrowDown size={16} />
              </a>

              <button
                className={`spotify-glass-control ${
                  spotifyConnected ? "is-connected" : ""
                }`}
                onClick={
                  spotifyConnected
                    ? onDisconnect
                    : onConnect
                }
                disabled={spotifyLoading}
                aria-label={
                  spotifyConnected
                    ? "Disconnect Spotify"
                    : "Connect Spotify"
                }
              >
                <span className="spotify-control-icon">
                  <Radio size={15} />
                </span>

                <span className="spotify-control-label">
                  <strong>
                    {spotifyLoading
                      ? "Connecting..."
                      : spotifyConnected
                        ? "Spotify connected"
                        : "Connect Spotify"}
                  </strong>

                  <small>
                    {spotifyConnected
                      ? "DISCONNECT"
                      : "PERSONALISE YOUR EXPERIENCE"}
                  </small>
                </span>

                <span className="spotify-control-dot" />
              </button>
            </motion.div>

            {spotifyError && (
              <div className="spotify-inline-error">
                {spotifyError}
              </div>
            )}

            {spotifyTrack && (
              <motion.div
                className="hero-now-playing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                NOW PLAYING · {spotifyTrack.name} —{" "}
                {spotifyTrack.artists}
              </motion.div>
            )}
          </div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, x: 45, rotateY: -8 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{
              duration: 1.15,
              delay: 0.2,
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
        if (event.key === "Enter" || event.key === " ") {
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
              VINYL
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
   UNIVERSE SCROLL REVEAL
========================================= */

function UniverseFill({ progress }) {
  const revealBottom = useTransform(
    progress,
    [0, 1],
    ["100%", "0%"]
  );

  const revealClip = useMotionTemplate`
    inset(0 0 ${revealBottom} 0)
  `;

  return (
    <span className="universe-scroll-fill">
      universe.
      <motion.span
        className="universe-green-layer"
        aria-hidden="true"
        style={{
          clipPath: revealClip,
          WebkitClipPath: revealClip,
        }}
      >
        universe.
      </motion.span>
    </span>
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
            <UniverseFill progress={scrollYProgress} />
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

      window.removeEventListener("focus", handleFocus);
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
    <main id="top" className="artilic-home">
      <HomepageStyles />

      <Navbar />

      <Hero
        spotifyTrack={spotifyTrack}
        spotifyConnected={spotifyConnected}
        spotifyLoading={spotifyLoading}
        spotifyError={spotifyError}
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
