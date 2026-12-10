
import {
  useEffect,
  useState,
  createContext,
  useContext,
} from "react";

import { AnimatePresence, motion } from "framer-motion";

import {
  ArrowLeft,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Disc3,
  Sparkles,
  Languages,
  Orbit,
} from "lucide-react";

import { fetchTrackLyrics } from "./lyrics";
import { controlSpotifyPlayback } from "./spotify";

import "./Experience.css";

/* =========================================
   SHARED LYRIC DATA
========================================= */

const LyricsContext = createContext({
  lines: [],
  timedLines: [],
  isSynced: false,
  status: "Connect Spotify and play a track to find its lyrics.",
  playbackPosition: 0,
});

const details = {
  atlas: {
    label: "ATLAS",
    track: "Somewhere, Somehow",
    artist: "Artilic Demo Artist",
  },
  "side-a": {
    label: "VINYL",
    track: "A Side of Memories",
    artist: "Artilic Demo Artist",
  },
  nocturne: {
    label: "NOCTURNE",
    track: "2:47 AM",
    artist: "Artilic Demo Artist",
  },
  typeplay: {
    label: "TYPEPLAY",
    track: "Digital Daydream",
    artist: "Artilic Demo Artist",
  },
  daydream: {
    label: "DAYDREAM",
    track: "A Little Longer",
    artist: "Artilic Demo Artist",
  },
  freestyle: {
    label: "FREESTYLE",
    track: "Unfiltered",
    artist: "Artilic Demo Artist",
  },
  hinglish: {
    label: "HINGLISH",
    track: "Lost in Translation",
    artist: "Artilic Demo Artist",
  },
};

function getTheme(world) {
  if (!world) return "atlas";

  const name = (
    world.className ||
    world.name ||
    ""
  ).toLowerCase();

  const themes = {
    archive: "atlas",
    atlas: "atlas",

    vinyl: "side-a",
    "side-a": "side-a",
    sidea: "side-a",

    "after-hours": "nocturne",
    afterhours: "nocturne",
    nocturne: "nocturne",

    y2k: "typeplay",
    typeplay: "typeplay",

    soft: "daydream",
    daydream: "daydream",

    freestyle: "freestyle",
    hinglish: "hinglish",
  };

  return themes[name] || "atlas";
}

/* =========================================
   01 — ATLAS
   A WORLD OF WORDS
========================================= */

function AtlasExperience({ activeLine }) {
  const { lines, status } = useContext(LyricsContext);

  const safeActive = Math.max(0, activeLine);
  const activeText = lines[safeActive] || "";

  const orbitWords = activeText
    ? activeText.split(/\s+/).filter(Boolean)
    : ["WORDS", "IN", "ORBIT", "AROUND", "YOU"];

  return (
    <div className="world-layout atlas-layout">
      <div className="atlas-topline">
        <span>ARTILIC / ATLAS PROJECT</span>
        <span>EARTH, IN EVERY WORD.</span>
      </div>

      <div className="atlas-universe">
        <div className="atlas-stars atlas-stars-one" />
        <div className="atlas-stars atlas-stars-two" />

        <motion.div
          className="atlas-orbit atlas-orbit-one"
          animate={{ rotate: 360 }}
          transition={{
            duration: 42,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <motion.div
          className="atlas-orbit atlas-orbit-two"
          animate={{ rotate: -360 }}
          transition={{
            duration: 58,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <motion.div
          className="atlas-globe"
          animate={{ rotate: 360 }}
          transition={{
            duration: 100,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <div className="atlas-globe-highlight" />
          <div className="atlas-globe-land atlas-land-one" />
          <div className="atlas-globe-land atlas-land-two" />
          <div className="atlas-globe-land atlas-land-three" />
          <div className="atlas-globe-latitudes" />
          <div className="atlas-globe-longitudes" />
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={safeActive}
            className="atlas-word-orbits"
            initial={{
              opacity: 0,
              scale: 0.85,
              rotateY: -35,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              rotateY: 360,
            }}
            exit={{
              opacity: 0,
              scale: 0.8,
              rotateY: 35,
            }}
            transition={{
              opacity: { duration: 0.5 },
              scale: { duration: 0.8 },
              rotateY: {
                duration: 55,
                repeat: Infinity,
                ease: "linear",
              },
            }}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              perspective: "1000px",
              transformStyle: "preserve-3d",
              zIndex: 5,
              pointerEvents: "none",
            }}
          >
            {orbitWords.map((word, index) => {
              const count = Math.max(orbitWords.length, 1);

              // A spiral that wraps around the globe.
              const angle = (index / count) * 540;

              // Spread words vertically over the globe.
              const vertical =
                count === 1
                  ? 0
                  : (index / (count - 1) - 0.5) * 190;

              const depth = 175;

              // Different apparent depths create the 3D effect.
              const depthFactor =
                Math.cos((angle * Math.PI) / 180);

              const front = depthFactor > 0;

              return (
                <motion.span
                  key={`${safeActive}-${index}-${word}`}
                  className={`atlas-orbit-word atlas-orbit-word-${index % 5}`}
                  initial={{
                    opacity: 0,
                    scale: 0.5,
                  }}
                  animate={{
                    opacity: front ? 1 : 0.3,
                    scale: front ? 1 : 0.82,
                  }}
                  transition={{
                    duration: 0.7,
                    delay: index * 0.055,
                  }}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    whiteSpace: "nowrap",
                    transform: `
                      translate(-50%, -50%)
                      rotateY(${angle}deg)
                      translateZ(${depth}px)
                      translateY(${vertical}px)
                    `,
                    transformStyle: "preserve-3d",
                    backfaceVisibility: "visible",
                    zIndex: front ? 5 : 1,
                    textShadow: front
                      ? "0 0 18px rgba(182,255,107,0.35)"
                      : "0 2px 8px rgba(0,0,0,0.8)",
                    filter: front
                      ? "brightness(1)"
                      : "brightness(0.55)",
                  }}
                >
                  {word}
                </motion.span>
              );
            })}
          </motion.div>
        </AnimatePresence>

        <div className="atlas-center-label">
          <Orbit size={15} />
          <span>WORDS WITHOUT BORDERS</span>
        </div>
      </div>

      <div className="atlas-bottomline">
        <span>01 / A WORLD OF ITS OWN</span>
        <span>
          {lines.length
            ? `LYRIC ${String(safeActive + 1).padStart(2, "0")} / ${String(lines.length).padStart(2, "0")}`
            : status}
        </span>
      </div>
    </div>
  );
}

/* =========================================
   02 — SIDE A
   THE RECORD IS THE CANVAS
========================================= */

function SideAExperience({ activeLine }) {
  const { lines, status } = useContext(LyricsContext);

  const safeActive = Math.max(0, activeLine);
  const currentLine = lines[safeActive] || "";

  const words = currentLine
    ? currentLine.split(/\s+/).filter(Boolean)
    : ["LET", "THE", "RECORD", "SPIN"];

  const ringSizes = [22, 33, 43];

  return (
    <div className="world-layout sidea-layout">
      <div className="sidea-header">
        <span>ARTILIC RECORDS</span>
        <span>CATALOGUE Nº 001</span>
      </div>

      <div className="sidea-stage">
        <div className="sidea-sleeve">
          <div className="sidea-sleeve-label">
            <span>ORIGINAL PRESSING</span>
            <span>33⅓ RPM</span>
          </div>

          <div className="sidea-sleeve-title">
            <span>THE SOUND</span>
            <strong>OF<br />FEELING.</strong>
          </div>

          <div className="sidea-sleeve-number">A—001</div>
        </div>

        <div className="sidea-turntable">
          <div className="sidea-record-shadow" />

          <motion.div
            className="sidea-record"
            animate={{ rotate: 360 }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <div className="sidea-record-grooves" />

            <div className="sidea-record-label">
              <Disc3 size={28} />
              <span>ARTILIC</span>
              <small>VINYL</small>
            </div>
          </motion.div>

          <div
            className="sidea-lyric-installation"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(72vw, 520px)",
              aspectRatio: "1 / 1",
              zIndex: 6,
              pointerEvents: "none",
            }}
          >
            <span
              className="sidea-lyric-kicker"
              style={{
                position: "absolute",
                left: "50%",
                top: "-28px",
                transform: "translateX(-50%)",
                whiteSpace: "nowrap",
              }}
            >
              CURRENT PRESSING / LYRIC GROOVES
            </span>

            <AnimatePresence mode="wait">
              <motion.div
                key={safeActive}
                className="sidea-lyric-rings"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.45 }}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                }}
              >
                {[0, 1, 2].map((ringIndex) => {
                  const ringWords = words
                    .map((word, index) => ({ word, index }))
                    .filter(({ index }) => index % 3 === ringIndex);

                  const radius = ringSizes[ringIndex];

                  return (
                    <motion.div
                      key={ringIndex}
                      className={`sidea-lyric-ring sidea-lyric-ring-${ringIndex}`}
                      animate={{
                        rotate: ringIndex % 2 === 0 ? 360 : -360,
                      }}
                      transition={{
                        duration: 45 + ringIndex * 12,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                      }}
                    >
                      {ringWords.map(({ word, index }, wordIndex) => {
                        const angle =
                          (360 / Math.max(ringWords.length, 1)) *
                          wordIndex;

                        const radians = (angle * Math.PI) / 180;

                        const x = Math.cos(radians) * radius;
                        const y = Math.sin(radians) * radius;

                        return (
                          <motion.span
                            key={`${safeActive}-${index}`}
                            className="sidea-ring-word"
                            initial={{
                              opacity: 0,
                              scale: 0.5,
                            }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                            }}
                            transition={{
                              duration: 0.5,
                              delay: wordIndex * 0.045,
                            }}
                            style={{
                              position: "absolute",
                              left: `${50 + x}%`,
                              top: `${50 + y}%`,
                              transform: `translate(-50%, -50%) rotate(${angle + 90}deg)`,
                              whiteSpace: "nowrap",
                              transformOrigin: "center",
                              textShadow: "0 0 10px rgba(0,0,0,0.9)",
                            }}
                          >
                            {word}
                          </motion.span>
                        );
                      })}
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.div
            className="sidea-tonearm"
            animate={{ rotate: [0, 2, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
      </div>

      <div className="sidea-footer">
        <span>NOW PLAYING / VINYL</span>
        <span>MADE TO BE FELT, NOT SKIPPED.</span>
        {!lines.length && (
          <span className="sidea-status">{status}</span>
        )}
      </div>
    </div>
  );
}

/* =========================================
   03 — NOCTURNE
   CINEMA AFTER DARK
   PRESERVED
========================================= */

function NocturneExperience({ activeLine }) {
  const { lines, status } = useContext(LyricsContext);

  const safeActive = Math.max(0, activeLine);
  const currentLine = lines[safeActive] || "";

  const words = currentLine
    ? currentLine.split(/\s+/).filter(Boolean)
    : ["SOME", "NIGHTS", "STAY", "WITH", "YOU"];

  return (
    <div className="world-layout nocturne-layout">
      <div className="nocturne-grain" />

      <div className="nocturne-topline">
        <span>ARTILIC PICTURES</span>
        <span>AN AFTER-DARK EXPERIENCE</span>
      </div>

      <div className="nocturne-scene">
        <div className="nocturne-light nocturne-light-one" />
        <div className="nocturne-light nocturne-light-two" />

        <motion.div
          className="nocturne-moon"
          animate={{
            y: [0, -12, 0],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="nocturne-title">
          <span>SCENE 03 / THE QUIET HOURS</span>
          <h2>
            THE NIGHT<br />
            <em>REMAINS.</em>
          </h2>
        </div>

        <div className="nocturne-lyrics">
          {words.length ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={safeActive}
                className="nocturne-lyric-composition"
              >
                {words.map((word, index) => {
                  const origins = [
                    { x: -100, y: -70, rotateX: 55 },
                    { x: 100, y: 55, rotateY: -60 },
                    { x: -55, y: 100, rotateX: -55 },
                    { x: 80, y: -80, rotateY: 55 },
                  ];

                  const origin = origins[index % origins.length];

                  return (
                    <motion.span
                      key={`${safeActive}-${index}`}
                      className={`nocturne-word nocturne-word-${index % 4}`}
                      initial={{
                        opacity: 0,
                        x: origin.x,
                        y: origin.y,
                        rotateX: origin.rotateX || 0,
                        rotateY: origin.rotateY || 0,
                        scale: 1.5,
                        filter: "blur(12px)",
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        y: 0,
                        rotateX: 0,
                        rotateY: 0,
                        scale: 1,
                        filter: "blur(0px)",
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.75,
                        filter: "blur(14px)",
                      }}
                      transition={{
                        duration: 1.1,
                        delay: index * 0.09,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {word}
                    </motion.span>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          ) : (
            <p className="nocturne-status">{status}</p>
          )}
        </div>
      </div>

      <div className="nocturne-bottomline">
        <span>02:47 AM</span>
        <span>THE WORLD CAN WAIT.</span>
        <span>ARTILIC / 003</span>
      </div>
    </div>
  );
}

/* =========================================
   04 — TYPEPLAY
   TYPOGRAPHY WITHOUT RULES
   PRESERVED
========================================= */

function TypeplayExperience({ activeLine }) {
  const { lines, status } = useContext(LyricsContext);

  const safeActive = Math.max(0, activeLine);
  const currentLine = lines[safeActive] || "";

  const words = currentLine
    ? currentLine.split(/\s+/).filter(Boolean)
    : ["WORDS", "CAN", "MOVE", "TOO"];

  const rotations = [-8, 5, -3, 9, -5, 4, -10, 6];
  const sizes = [1.4, 0.85, 1.9, 1.05, 1.55, 0.9, 1.25, 1.7];

  return (
    <div className="world-layout typeplay-layout">
      <div className="typeplay-header">
        <span>ARTILIC / TYPE STUDY Nº 004</span>
        <span>WORDS ARE THE ARTWORK.</span>
      </div>

      <div className="typeplay-stage">
        <div className="typeplay-background-type">
          TYPE<br />IS<br />ALIVE
        </div>

        <div className="typeplay-caption typeplay-caption-one">
          AN EXPERIMENT IN EXPRESSION
        </div>

        <div className="typeplay-caption typeplay-caption-two">
          NO GRID. NO EXPECTATIONS.
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={safeActive}
            className="typeplay-word-field"
          >
            {words.map((word, index) => (
              <motion.span
                key={`${safeActive}-${index}`}
                className={`typeplay-word typeplay-word-${index % 6}`}
                initial={{
                  opacity: 0,
                  x: index % 2 ? 100 : -100,
                  y: index % 3 ? 80 : -80,
                  rotate: rotations[index % rotations.length] * 2,
                  scaleX: 0.2,
                  scaleY: 1.8,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  rotate: rotations[index % rotations.length],
                  scaleX: 1,
                  scaleY: 1,
                }}
                exit={{
                  opacity: 0,
                  scaleX: 1.8,
                  scaleY: 0.2,
                  rotate: 12,
                }}
                transition={{
                  duration: 0.75,
                  delay: index * 0.055,
                  type: "spring",
                  stiffness: 90,
                  damping: 13,
                }}
                style={{
                  "--typeplay-size": sizes[index % sizes.length],
                }}
              >
                {word}
              </motion.span>
            ))}
          </motion.div>
        </AnimatePresence>

        <motion.div
          className="typeplay-side-mark"
          animate={{ rotate: [0, 90, 0] }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          A.
        </motion.div>
      </div>

      <div className="typeplay-footer">
        <span>PLAY WITH THE WORDS.</span>
        <span>{lines.length ? `LINE ${safeActive + 1}` : status}</span>
        <span>EXPERIMENT 004</span>
      </div>
    </div>
  );
}

/* =========================================
   05 — DAYDREAM
   A PLAYGROUND FOR THE IMAGINATION
========================================= */

function DaydreamExperience({ activeLine }) {
  const { lines, status } = useContext(LyricsContext);

  const safeActive = Math.max(0, activeLine);
  const currentLine = lines[safeActive] || "";

  const words = currentLine
    ? currentLine.split(/\s+/).filter(Boolean)
    : ["DREAM", "A", "LITTLE", "LOUDER"];

  // Keep the lyric composition below the heading.
  const positions = [
    { x: -100, y: -20, rotate: -9 },
    { x: 85, y: -15, rotate: 7 },
    { x: -55, y: 25, rotate: 5 },
    { x: 105, y: 28, rotate: -5 },
    { x: 0, y: -5, rotate: 3 },
    { x: -120, y: 5, rotate: -4 },
    { x: 115, y: 10, rotate: 8 },
  ];

  return (
    <div className="world-layout daydream-layout">
      <div className="daydream-topline">
        <span>WELCOME TO YOUR DAYDREAM</span>
        <Sparkles size={17} />
        <span>NO REALITY REQUIRED.</span>
      </div>

      <div className="daydream-scene">
        <motion.div
          className="daydream-shape daydream-shape-one"
          animate={{
            y: [0, -25, 0],
            rotate: [0, 18, 0],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
          }}
        />

        <motion.div
          className="daydream-shape daydream-shape-two"
          animate={{
            x: [0, 20, 0],
            rotate: [0, -20, 0],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
          }}
        />

        <motion.div
          className="daydream-shape daydream-shape-three"
          animate={{
            y: [0, 18, 0],
            scale: [1, 1.12, 1],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
          }}
        />

        <div className="daydream-heading">
          <span>A LITTLE BIT OF MAGIC</span>
          <h2>
            LET YOUR<br />
            MIND <em>WANDER.</em>
          </h2>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={safeActive}
            className="daydream-word-field"
            style={{
              position: "absolute",
              top: "62%",
              left: "50%",
              width: "min(720px, 92%)",
              height: "34%",
              transform: "translateX(-50%)",
              overflow: "visible",
              zIndex: 4,
            }}
          >
            {words.map((word, index) => {
              const position = positions[index % positions.length];

              return (
                <motion.span
                  key={`${safeActive}-${index}`}
                  className={`daydream-word daydream-word-${index % 5}`}
                  initial={{
                    opacity: 0,
                    x: position.x * 1.7,
                    y: position.y * 1.7,
                    rotate: position.rotate * 3,
                    scale: 0.2,
                  }}
                  animate={{
                    opacity: 1,
                    x: position.x,
                    y: position.y,
                    rotate: position.rotate,
                    scale: [0.7, 1.12, 1],
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.4,
                    rotate: position.rotate * -2,
                  }}
                  transition={{
                    duration: 0.85,
                    delay: index * 0.07,
                    type: "spring",
                    stiffness: 85,
                    damping: 11,
                  }}
                  style={{
                    position: "relative",
                    display: "inline-block",
                    margin: "8px 12px",
                  }}
                >
                  {word}
                </motion.span>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="daydream-footer">
        <span>MAKE ROOM FOR WONDER.</span>
        <span>{lines.length ? `DREAM ${safeActive + 1}` : status}</span>
        <span>ARTILIC / 005</span>
      </div>
    </div>
  );
}

/* =========================================
   06 — FREESTYLE
   PRESERVED FROM THE ORIGINAL FILE
========================================= */

function FreestyleExperience({ activeLine }) {
  const { lines } = useContext(LyricsContext);

  const positions = [
    { left: "5%", top: "16%", rotate: -7 },
    { left: "48%", top: "27%", rotate: 4 },
    { left: "15%", top: "61%", rotate: 5 },
    { left: "57%", top: "70%", rotate: -4 },
  ];

  const safeActive = Math.max(0, activeLine);
  const visibleLines = lines
    .map((line, index) => ({ line, index }))
    .filter(({ index }) => Math.abs(index - safeActive) <= 1);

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
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        />

        <motion.div
          className="freestyle-shape freestyle-shape-b"
          animate={{ rotate: -360, y: [0, -15, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        />

        <div className="freestyle-lyric-field">
          {visibleLines.map(({ line, index }, displayIndex) => {
            const active = index === safeActive;
            const position = positions[displayIndex % positions.length];

            return (
              <motion.div
                key={`${index}-${line}`}
                className={`freestyle-lyric ${
                  active ? "is-active" : ""
                }`}
                style={{
                  left: position.left,
                  top: position.top,
                  rotate: position.rotate,
                }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={
                  active
                    ? {
                        opacity: 1,
                        scale: [0.75, 1.12, 1],
                        y: [-15, 0],
                        rotate: [
                          position.rotate - 8,
                          position.rotate + 4,
                          position.rotate,
                        ],
                      }
                    : {
                        opacity: 0.28,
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
                    key={`${index}-${wordIndex}`}
                    animate={{
                      opacity: active ? 1 : 0.65,
                      y: 0,
                      rotate: active
                        ? wordIndex % 2 === 0 ? -2 : 2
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

/* =========================================
   07 — HINGLISH
   ENGLISH × हिंदी
========================================= */

const hindiWordMap = {
  love: "प्यार",
  loved: "प्यार",
  loving: "प्यार",
  heart: "दिल",
  hearts: "दिल",
  night: "रात",
  nights: "रातें",
  dream: "ख़्वाब",
  dreams: "ख़्वाब",
  memory: "याद",
  memories: "यादें",
  remember: "याद",
  eyes: "आँखें",
  eye: "आँख",
  soul: "रूह",
  life: "ज़िंदगी",
  world: "दुनिया",
  forever: "हमेशा",
  alone: "अकेला",
  together: "साथ",
  moon: "चाँद",
  stars: "सितारे",
  rain: "बारिश",
  tears: "आँसू",
  smile: "मुस्कान",
  beautiful: "ख़ूबसूरत",
  feeling: "एहसास",
  feelings: "एहसास",
  home: "घर",
  stay: "रुकना",
  lost: "खोया",
  time: "वक़्त",
  you: "तुम",
  me: "मैं",
  mine: "मेरा",
  yours: "तुम्हारा",
  missing: "याद",
  miss: "याद",
  touch: "छुअन",
  fire: "आग",
  breathe: "साँस",
  tomorrow: "कल",
  yesterday: "बीता कल",
  today: "आज",
  silence: "ख़ामोशी",
  pain: "दर्द",
  happy: "ख़ुश",
  sad: "उदास",
  goodbye: "अलविदा",
  hello: "नमस्ते",
};

function HinglishLyric({ line, lineIndex, active }) {
  const tokens = line.split(/(\s+)/);
  let replacements = 0;

  return (
    <span className="hinglish-lyric-text">
      {tokens.map((token, index) => {
        if (!token.trim()) return token;

        const clean = token.toLowerCase().replace(/[^a-z']/g, "");
        const hindi = hindiWordMap[clean];

        if (hindi && replacements < 3) {
          replacements += 1;

          return (
            <motion.span
              key={`${lineIndex}-${index}`}
              className="hinglish-translated-word"
              initial={{
                opacity: 0,
                y: 22,
                rotateX: -55,
                scale: 0.8,
              }}
              animate={{
                opacity: 1,
                y: 0,
                rotateX: 0,
                scale: active ? 1.08 : 1,
              }}
              transition={{
                delay: index * 0.045,
                duration: 0.65,
                type: "spring",
                stiffness: 115,
              }}
              title={`${token} → ${hindi}`}
            >
              {hindi}
            </motion.span>
          );
        }

        return (
          <motion.span
            key={`${lineIndex}-${index}`}
            className="hinglish-english-word"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: index * 0.025,
              duration: 0.4,
            }}
          >
            {token}
          </motion.span>
        );
      })}
    </span>
  );
}

function HinglishExperience({ activeLine }) {
  const { lines, status, isSynced } = useContext(LyricsContext);

  const [showOriginal, setShowOriginal] = useState(false);

  const safeActive = Math.max(0, activeLine);

  // Always keep the current lyric and its neighbours in the visible window.
  // This means the user never has to scroll to find the active lyric.
  const selectedLines = lines.length
    ? lines
        .map((text, index) => ({ text, index }))
        .filter(({ index }) => {
          if (activeLine < 0) return index < 3;
          return Math.abs(index - safeActive) <= 1;
        })
    : [];

  return (
    <div className="world-layout hinglish-layout">
      <div className="hinglish-grain" />

      <div className="hinglish-topline">
        <span>ARTILIC / LANGUAGE STUDY 007</span>
        <span>ENGLISH × हिंदी</span>
      </div>

      <div className="hinglish-hero-type">
        <span className="hinglish-its">SOME WORDS FEEL DIFFERENT.</span>

        <motion.h2
          initial={{ opacity: 0, y: 55, rotateX: -35 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{
            duration: 1,
            type: "spring",
            stiffness: 80,
          }}
        >
          <span className="hinglish-devanagari">दिल</span>
          <span className="hinglish-iron">SE.</span>
        </motion.h2>

        <span className="hinglish-hero-caption">
          NOT JUST WHAT YOU HEAR. WHAT YOU FEEL.
        </span>
      </div>

      <div className="hinglish-lyrics-area">
        <div className="hinglish-lyrics-heading">
          <div>
            <span>LOST IN TRANSLATION</span>
            <small>ENGLISH WORDS, HINDI SOUL.</small>
          </div>

          <Languages size={19} />
        </div>

        <div className="hinglish-mode-switch">
          <button
            className={!showOriginal ? "is-selected" : ""}
            onClick={() => setShowOriginal(false)}
          >
            MIXED
          </button>

          <button
            className={showOriginal ? "is-selected" : ""}
            onClick={() => setShowOriginal(true)}
          >
            ORIGINAL
          </button>
        </div>

        {selectedLines.length ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${safeActive}-${showOriginal}`}
              className="hinglish-lyrics-list"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              style={{
                overflow: "hidden",
              }}
            >
              {selectedLines.map(({ text, index }) => (
                <motion.div
                  key={`${index}-${text}`}
                  className={`hinglish-lyric-line ${
                    index === activeLine ? "is-active" : ""
                  }`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{
                    opacity: index === activeLine ? 1 : 0.42,
                    y: 0,
                    scale: index === activeLine ? 1 : 0.98,
                  }}
                  transition={{
                    duration: 0.35,
                    delay: 0.035,
                  }}
                >
                  {showOriginal ? (
                    <span className="hinglish-original-line">
                      {text}
                    </span>
                  ) : (
                    <HinglishLyric
                      line={text}
                      lineIndex={index}
                      active={index === activeLine}
                    />
                  )}

                  <span className="hinglish-line-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        ) : (
          <p className="lyrics-empty-state">{status}</p>
        )}
      </div>

      <div className="hinglish-footer">
        <span>NOT A TRANSLATION.</span>
        <span>A DIFFERENT WAY TO FEEL THE WORDS.</span>
        <span>००७ / ARTILIC</span>
      </div>
    </div>
  );
}

/* =========================================
   WORLD SELECTOR
========================================= */

function ExperienceContent({ theme, activeLine }) {
  switch (theme) {
    case "atlas":
      return <AtlasExperience activeLine={activeLine} />;

    case "side-a":
      return <SideAExperience activeLine={activeLine} />;

    case "nocturne":
      return <NocturneExperience activeLine={activeLine} />;

    case "typeplay":
      return <TypeplayExperience activeLine={activeLine} />;

    case "daydream":
      return <DaydreamExperience activeLine={activeLine} />;

    case "freestyle":
      return <FreestyleExperience activeLine={activeLine} />;

    case "hinglish":
      return <HinglishExperience activeLine={activeLine} />;

    default:
      return <AtlasExperience activeLine={activeLine} />;
  }
}

/* =========================================
   MAIN EXPERIENCE
========================================= */

export default function Experience({
  spotifyConnected,
  spotifyTrack,
  onDisconnectSpotify,
}) {
  const [activeWorld, setActiveWorld] = useState(null);
  const [activeLine, setActiveLine] = useState(-1);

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
  const fallbackTrack = details[theme] || details.atlas;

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
        setLyricsStatus(result.status || "Lyrics loaded.");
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

  useEffect(() => {
    const openExperience = (event) => {
      setActiveWorld(event.detail);
      setActiveLine(-1);
    };

    window.addEventListener("artilic:open-world", openExperience);

    return () => {
      window.removeEventListener("artilic:open-world", openExperience);
    };
  }, []);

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

  useEffect(() => {
    if (!lyricsLines.length) {
      setActiveLine(-1);
      return;
    }

    if (lyricsSynced && timedLyrics.length) {
      let currentIndex = -1;

      for (let i = 0; i < timedLyrics.length; i++) {
        if (timedLyrics[i].timeMs <= playbackPosition) {
          currentIndex = i;
        } else {
          break;
        }
      }

      setActiveLine(currentIndex);
      return;
    }

    const duration = spotifyTrack?.duration_ms || 0;

    const estimatedIndex = duration
      ? Math.min(
          lyricsLines.length - 1,
          Math.floor(
            (playbackPosition / duration) * lyricsLines.length
          )
        )
      : 0;

    setActiveLine(estimatedIndex);
  }, [
    playbackPosition,
    timedLyrics,
    lyricsSynced,
    lyricsLines,
    spotifyTrack?.duration_ms,
  ]);

  useEffect(() => {
    if (!activeWorld) return;

    const handleKey = (event) => {
      if (event.key === "Escape") setActiveWorld(null);
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [activeWorld]);

  const closeExperience = () => setActiveWorld(null);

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

  const formatTime = (milliseconds) => {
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
                    playbackPosition,
                  }}
                >
                  <ExperienceContent
                    theme={theme}
                    activeLine={activeLine}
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
                  title="Previous track is not available here"
                >
                  <SkipBack size={17} />
                </button>

                <button
                  className="player-play"
                  aria-label={
                    displayedPlaying ? "Pause track" : "Play track"
                  }
                  disabled={
                    !spotifyConnected ||
                    !spotifyTrack ||
                    playbackBusy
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
                  title="Next track is not available here"
                >
                  <SkipForward size={17} />
                </button>
              </div>

              <div className="player-timeline">
                <span>
                  {spotifyTrack ? formatTime(position) : "0:00"}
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
                  {spotifyTrack ? formatTime(duration) : "0:00"}
                </span>
              </div>
            </div>

            <div className="player-extras">
              <span className="spotify-playback-status">
                {spotifyConnected
                  ? spotifyTrack
                    ? displayedPlaying ? "PLAYING" : "PAUSED"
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
