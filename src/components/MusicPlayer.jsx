import React, { useEffect, useRef, useState, useCallback } from "react";
import { PLAYLIST } from "../data/portfolioData";
import { useSound } from "../context/SoundContext";

const KEY = "p5_music";
const VOLUME = 0.45;

/* Backing Synth for fallback when MP3 is unavailable */
function createSynth() {
  const AC = window.AudioContext || window.webkitAudioContext;
  const KEYS = [2, 9, 7, 0, 5];
  const BPMS = [102, 96, 108, 92, 100];
  const BARS = 64;
  const GAIN = 0.8;
  let ctx = null, master = null, noiseBuf = null;
  let playing = false, idx = 0, vol = VOLUME, muted = false;
  let step = 0, nextT = 0, offset = 0, t0 = 0, sched = 0;

  const bpm = () => BPMS[idx % BPMS.length];
  const stepDur = () => 60 / bpm() / 4;
  const total = () => BARS * 16 * stepDur();
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const key = () => 48 + KEYS[idx % KEYS.length];

  function build() {
    ctx = new AC();
    master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    master.connect(comp);
    comp.connect(ctx.destination);
    applyGain();
    const len = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  function applyGain() {
    if (master) master.gain.setTargetAtTime(muted ? 0 : vol * GAIN, ctx.currentTime, 0.015);
  }

  function tone(freq, t, dur, type, v, cutoff) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type;
    o.frequency.value = freq;
    f.type = "lowpass";
    f.frequency.value = cutoff;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function noise(t, dur, v, hp) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf;
    f.type = "highpass";
    f.frequency.value = hp;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.3);
  }

  const CH = [
    { root: 2, notes: [5, 9, 12, 16] },
    { root: 7, notes: [11, 14, 17, 21] },
    { root: 0, notes: [4, 7, 11, 14] },
    { root: 9, notes: [12, 16, 19, 23] },
  ];

  function schedule(s, t) {
    const sd = stepDur();
    const bar = Math.floor(s / 16), p = s % 16;
    const ci = Math.floor((bar % 8) / 2);
    const ch = CH[ci], nx = CH[(ci + 1) % 4];
    const r = key();
    if (p === 0 || p === 10 || (p === 6 && bar % 2)) kick(t);
    if (p === 4 || p === 12) { noise(t, 0.14, 0.32, 1800); tone(190, t, 0.1, "triangle", 0.18, 1200); }
    if (p % 2 === 0) noise(t + (p % 4 === 2 ? sd * 0.35 : 0), 0.045, p % 4 === 0 ? 0.16 : 0.09, 7000);
    const b = r - 12 + ch.root;
    if (p === 0) tone(mtof(b), t, sd * 5, "triangle", 0.5, 520);
    if (p === 6) tone(mtof(b + 7), t, sd * 2, "triangle", 0.4, 520);
    if (p === 8) tone(mtof(b + 12), t, sd * 2, "triangle", 0.36, 520);
    if (p === 10) tone(mtof(b + 10), t, sd * 2, "triangle", 0.34, 520);
    if (p === 14 && bar % 2) tone(mtof(r - 12 + nx.root - 1), t, sd * 1.6, "triangle", 0.34, 520);
    const stab = bar % 2 ? p === 6 : p === 3 || p === 10;
    if (stab) ch.notes.forEach((n, i) => tone(mtof(r + 12 + ch.root + n - (n > 12 ? 12 : 0)), t + i * 0.006, sd * 3.2, i % 2 ? "sine" : "triangle", 0.11, 2200));
  }

  function pump() {
    if (!playing || !ctx) return;
    while (nextT < ctx.currentTime + 0.18) {
      if (step >= BARS * 16) {
        stop();
        return;
      }
      schedule(step, nextT);
      nextT += stepDur();
      step++;
    }
  }

  function start() {
    playing = true;
    t0 = ctx.currentTime + 0.05;
    step = Math.floor(offset / (stepDur() * 16)) * 16;
    offset = step * stepDur();
    nextT = t0;
    clearInterval(sched);
    sched = setInterval(pump, 25);
    pump();
  }

  function stop() {
    playing = false;
    clearInterval(sched);
    offset = 0;
  }

  return {
    track: (i) => { stop(); idx = i; },
    play: () => {
      if (!AC) return Promise.reject(new Error("no AudioContext"));
      if (playing) return Promise.resolve();
      if (!ctx) build();
      return (ctx.state === "running" ? Promise.resolve() : ctx.resume()).then(() => {
        if (!playing) start();
      });
    },
    pause: () => {
      if (!playing) return;
      playing = false;
      clearInterval(sched);
    },
    set volume(v) { vol = v; applyGain(); },
    set muted(m) { muted = !!m; applyGain(); },
    get duration() { return total(); },
  };
}

function getAltCaseUrl(urlStr) {
  if (!urlStr) return null;
  try {
    const url = new URL(urlStr, window.location.href);
    const pathname = url.pathname;
    const slashIdx = pathname.lastIndexOf("/");
    if (slashIdx === -1) return null;
    const filename = pathname.substring(slashIdx + 1);
    if (!filename) return null;

    const firstChar = filename.charAt(0);
    const isUpper = firstChar === firstChar.toUpperCase();
    const toggledChar = isUpper ? firstChar.toLowerCase() : firstChar.toUpperCase();
    if (toggledChar === firstChar) return null;

    const altFilename = toggledChar + filename.slice(1);
    url.pathname = pathname.substring(0, slashIdx + 1) + altFilename;
    return url.href;
  } catch {
    const slashIdx = urlStr.lastIndexOf("/");
    if (slashIdx === -1) return null;
    const filename = urlStr.substring(slashIdx + 1);
    const firstChar = filename.charAt(0);
    const isUpper = firstChar === firstChar.toUpperCase();
    const toggledChar = isUpper ? firstChar.toLowerCase() : firstChar.toUpperCase();
    if (toggledChar === firstChar) return null;
    return urlStr.substring(0, slashIdx + 1) + toggledChar + filename.slice(1);
  }
}

function pad(v) {
  return String(v).padStart(2, "0");
}

function fmt(s) {
  return isFinite(s) && s > 0 ? Math.floor(s / 60) + ":" + pad(Math.floor(s % 60)) : "--:--";
}

export default function MusicPlayer() {
  const { playHover, playBack } = useSound();

  const [isOpen, setIsOpen] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [usingSynth, setUsingSynth] = useState(false);
  const [slideDirection, setSlideDirection] = useState("");

  const mediaRef = useRef(null);
  const synthRef = useRef(null);
  const caseFallbackAttemptedRef = useRef(false);
  const loadDebounceTimerRef = useRef(null);
  const wheelLockRef = useRef(0);
  const barRef = useRef(null);
  const isDraggingRef = useRef(false);
  const lastStorageSaveRef = useRef(0);
  const latestStateRef = useRef({
    playing: true,
    muted: false,
    idx: 0,
    t: 0,
    open: false,
  });

  const n = PLAYLIST.length;
  const wrap = (i) => (i + n) % n;

  // Initialize media element and restore state
  useEffect(() => {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    } catch {}

    const initialIndex = Number.isInteger(saved.idx) && saved.idx >= 0 && saved.idx < n ? saved.idx : 0;
    const initialMuted = !!saved.muted;

    setTrackIndex(initialIndex);
    setIsMuted(initialMuted);

    const media = new Audio();
    media.preload = "metadata"; // Explicit metadata preload to avoid ~32.5MB download
    media.volume = VOLUME;
    media.muted = initialMuted;
    mediaRef.current = media;
    synthRef.current = createSynth();

    const onTimeUpdate = () => {
      if (!isDraggingRef.current) {
        setCurrentTime(media.currentTime || 0);
      }
    };
    const onLoadedMetadata = () => {
      setDuration(media.duration || 0);
      setIsBuffering(false);
    };
    const onWaiting = () => setIsBuffering(true);
    const onLoadStart = () => setIsBuffering(true);
    const onCanPlay = () => setIsBuffering(false);
    const onPlaying = () => {
      setIsBuffering(false);
      setIsPlaying(true);
    };
    const onPause = () => {
      setIsBuffering(false);
      setIsPlaying(false);
    };
    const onEnded = () => {
      changeTrack(1, true);
    };

    const onError = () => {
      setIsBuffering(false);
      if (!media.src || media.src === "" || media.src === window.location.href) return;

      if (!caseFallbackAttemptedRef.current) {
        const currentSrc = media.currentSrc || media.src;
        const altSrc = getAltCaseUrl(currentSrc);
        if (altSrc && altSrc !== currentSrc) {
          caseFallbackAttemptedRef.current = true;
          console.warn(`[P5 Music] Gagal memuat audio. Mencoba case-fallback: ${altSrc}`);
          media.src = altSrc;
          media.load();
          media.play().catch(() => {});
          return;
        }
      }

      console.warn("[P5 Music] MP3 gagal dimuat, mengaktifkan backing synth.");
      setUsingSynth(true);
      media.pause();
      if (synthRef.current) {
        synthRef.current.track(initialIndex);
        synthRef.current.play().catch(() => {});
      }
    };

    media.addEventListener("timeupdate", onTimeUpdate);
    media.addEventListener("loadedmetadata", onLoadedMetadata);
    media.addEventListener("waiting", onWaiting);
    media.addEventListener("loadstart", onLoadStart);
    media.addEventListener("canplay", onCanPlay);
    media.addEventListener("playing", onPlaying);
    media.addEventListener("pause", onPause);
    media.addEventListener("ended", onEnded);
    media.addEventListener("error", onError);

    // Initial load
    commitLoad(initialIndex, saved.t || 0, false);

    // First gesture unmute listener
    const unlockEvents = ["pointerdown", "keydown", "touchstart", "click"];
    function onFirstGesture() {
      if (mediaRef.current && mediaRef.current.paused) {
        mediaRef.current.play().catch(() => {});
      }
      unlockEvents.forEach((ev) => document.removeEventListener(ev, onFirstGesture, true));
    }
    unlockEvents.forEach((ev) => document.addEventListener(ev, onFirstGesture, { once: true, capture: true }));

    return () => {
      media.pause();
      media.removeAttribute("src");
      media.load();
      if (synthRef.current) synthRef.current.pause();
      unlockEvents.forEach((ev) => document.removeEventListener(ev, onFirstGesture, true));
    };
  }, []);

  // Save state to localStorage (throttled for currentTime ticks to avoid mobile main-thread I/O)
  useEffect(() => {
    latestStateRef.current = {
      playing: isPlaying,
      muted: isMuted,
      idx: trackIndex,
      t: +(currentTime || 0).toFixed(2),
      open: isOpen,
    };
    const now = performance.now();
    if (now - lastStorageSaveRef.current < 2000) return;
    lastStorageSaveRef.current = now;
    try {
      localStorage.setItem(KEY, JSON.stringify(latestStateRef.current));
    } catch {}
  }, [currentTime]);

  useEffect(() => {
    latestStateRef.current = {
      playing: isPlaying,
      muted: isMuted,
      idx: trackIndex,
      t: +(currentTime || 0).toFixed(2),
      open: isOpen,
    };
    lastStorageSaveRef.current = performance.now();
    try {
      localStorage.setItem(KEY, JSON.stringify(latestStateRef.current));
    } catch {}
  }, [isPlaying, isMuted, trackIndex, isOpen]);

  useEffect(() => {
    const flushState = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify(latestStateRef.current));
      } catch {}
    };
    window.addEventListener("pagehide", flushState);
    return () => window.removeEventListener("pagehide", flushState);
  }, []);

  // Handle Mute toggle
  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (mediaRef.current) mediaRef.current.muted = nextMuted;
    if (synthRef.current) synthRef.current.muted = nextMuted;
  };

  // Play / Pause toggle
  const togglePlay = () => {
    if (loadDebounceTimerRef.current) {
      clearTimeout(loadDebounceTimerRef.current);
      loadDebounceTimerRef.current = null;
      commitLoad(trackIndex, 0, true);
      return;
    }

    if (usingSynth) {
      if (isPlaying) {
        synthRef.current.pause();
        setIsPlaying(false);
      } else {
        synthRef.current.play();
        setIsPlaying(true);
      }
    } else {
      if (mediaRef.current) {
        if (mediaRef.current.paused) {
          mediaRef.current.play().catch(() => {});
          setIsPlaying(true);
        } else {
          mediaRef.current.pause();
          setIsPlaying(false);
        }
      }
    }
  };

  // Commit actual audio loading
  const commitLoad = useCallback((idx, startAt = 0, shouldPlay = true) => {
    setUsingSynth(false);
    caseFallbackAttemptedRef.current = false;
    const media = mediaRef.current;
    if (!media) return;

    media.src = PLAYLIST[idx].src;
    media.load();

    if (startAt > 0) {
      const onMeta = () => {
        try {
          media.currentTime = Math.min(startAt, (media.duration || startAt) - 0.5);
        } catch {}
        media.removeEventListener("loadedmetadata", onMeta);
      };
      media.addEventListener("loadedmetadata", onMeta);
    }

    if (shouldPlay) {
      media.play().catch(() => {});
    }
  }, []);

  // Cancel any active media request cleanly
  const cancelMediaRequest = useCallback(() => {
    const media = mediaRef.current;
    if (media) {
      try {
        media.pause();
      } catch {}
      media.removeAttribute("src");
      media.load();
    }
    if (synthRef.current) synthRef.current.pause();
    setIsBuffering(false);
  }, []);

  // Close music menu when clicking/tapping anywhere outside the music cards & controls
  useEffect(() => {
    if (!isOpen) return;
    function handleOutsidePointerDown(e) {
      const target = e.target;
      if (
        !target ||
        !target.closest ||
        !target.closest(".pm-card, .pm-count, .pm-audio, .pm-close, .pm-nav-btn, .p5-music-launcher")
      ) {
        playBack();
        setIsOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [isOpen, playBack]);

  // Change track with 120ms debounce
  const changeTrack = useCallback(
    (dir, auto = false) => {
      if (!auto) playHover();
      const nextIdx = wrap(trackIndex + dir);
      setTrackIndex(nextIdx);
      setCurrentTime(0);
      setSlideDirection(dir > 0 ? "next" : "prev");

      setTimeout(() => setSlideDirection(""), 300);

      // Cleanly cancel previous download request
      cancelMediaRequest();

      // Debounce 120ms for rapid navigation (mouse wheel / next spam)
      clearTimeout(loadDebounceTimerRef.current);
      loadDebounceTimerRef.current = setTimeout(() => {
        commitLoad(nextIdx, 0, isPlaying);
      }, 120);
    },
    [trackIndex, isPlaying, playHover, cancelMediaRequest, commitLoad]
  );

  // Mouse wheel over panel
  const handleWheel = (e) => {
    e.preventDefault();
    const now = performance.now();
    if (Math.abs(e.deltaY) < 6 || now - wheelLockRef.current < 160) return;
    wheelLockRef.current = now;
    changeTrack(e.deltaY > 0 ? 1 : -1);
  };

  // Seekbar interaction
  const handleSeek = (e) => {
    if (!barRef.current || !mediaRef.current) return;
    const r = barRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const targetTime = ratio * (mediaRef.current.duration || 0);
    setCurrentTime(targetTime);
    mediaRef.current.currentTime = targetTime;
  };

  const currentTrack = PLAYLIST[trackIndex] || PLAYLIST[0];
  const prevTrack = PLAYLIST[wrap(trackIndex - 1)];
  const nextTrack = PLAYLIST[wrap(trackIndex + 1)];
  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <aside
      className={`p5-music ${isPlaying ? "is-playing" : ""} ${isBuffering ? "is-buffering" : ""}`}
      data-open={String(isOpen)}
      data-slide={slideDirection || undefined}
      aria-label="Pemutar musik"
    >
      {/* Launcher button */}
      <button
        type="button"
        className="p5-music-launcher"
        aria-expanded={isOpen}
        aria-label="Buka pemutar musik"
        onClick={() => {
          playHover();
          setIsOpen(true);
        }}
      >
        <span className="pm-launch-eq" aria-hidden="true">
          <b></b><b></b><b></b><b></b>
        </span>
        <span className="pm-launch-text">MUSIC</span>
      </button>

      {/* Expanded panel */}
      <div
        className="p5-music-panel"
        role="region"
        aria-label="Pilih musik"
        onWheel={handleWheel}
      >
        <div className="pm-top">
          <span className="pm-count" aria-hidden="true">
            {pad(trackIndex + 1)}/{pad(n)}
          </span>
          <button
            type="button"
            className={`pm-btn pm-audio ${isMuted ? "is-off" : ""}`}
            onClick={toggleMute}
            aria-pressed={!isMuted}
          >
            {isMuted ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor" />
                <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
            <span>AUDIO {isMuted ? "OFF" : "ON"}</span>
          </button>
          <button
            type="button"
            className="pm-btn pm-close"
            aria-label="Tutup pemutar musik"
            onClick={() => {
              playBack();
              setIsOpen(false);
            }}
          >
            ✕
          </button>
        </div>

        {/* 3-Card Stack */}
        <div className="pm-stack">
          {/* PREV card */}
          <button
            type="button"
            className="pm-card pm-prev"
            aria-label="Lagu sebelumnya"
            onClick={() => changeTrack(-1)}
          >
            <span className="pm-ico" aria-hidden="true">△</span>
            <span className="pm-meta">
              <span className="pm-title">{prevTrack.title}</span>
              <span className="pm-artist">{prevTrack.artist}</span>
            </span>
            <span className="pm-chip">PREV</span>
          </button>

          {/* NOW card */}
          <div className="pm-card pm-now">
            <div className="pm-now-row">
              <span className="pm-disc" aria-hidden="true">
                <i className="pm-eq"><b></b><b></b><b></b></i>
              </span>
              <span className="pm-meta">
                <span className="pm-titlerow">
                  <span className="pm-badge">{pad(trackIndex + 1)}</span>
                  <span className="pm-title">{currentTrack.title}</span>
                </span>
                <span className="pm-sub">
                  <span className="pm-jp">{currentTrack.jp || "作戦を指示する"} •</span>
                  <span className="pm-artist">
                    {currentTrack.artist} {usingSynth && "· BACKING SYNTH"}
                  </span>
                </span>
              </span>
              <button
                type="button"
                className="pm-btn pm-play"
                aria-label={isPlaying ? "Jeda" : "Putar"}
                onClick={togglePlay}
              >
                {isPlaying ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
                  </svg>
                )}
              </button>
            </div>

            {/* Seek Bar */}
            <div className="pm-seek">
              <div
                ref={barRef}
                className="pm-bar"
                role="slider"
                tabIndex={0}
                aria-label="Posisi lagu"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progressRatio * 100)}
                onPointerDown={(e) => {
                  isDraggingRef.current = true;
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {}
                  handleSeek(e);
                }}
                onPointerMove={(e) => isDraggingRef.current && handleSeek(e)}
                onPointerUp={(e) => {
                  isDraggingRef.current = false;
                  try {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  } catch {}
                }}
                onPointerCancel={() => {
                  isDraggingRef.current = false;
                }}
                onLostPointerCapture={() => {
                  isDraggingRef.current = false;
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" && mediaRef.current) {
                    mediaRef.current.currentTime += 5;
                  } else if (e.key === "ArrowLeft" && mediaRef.current) {
                    mediaRef.current.currentTime = Math.max(0, mediaRef.current.currentTime - 5);
                  }
                }}
              >
                <span className="pm-bar-fill" style={{ width: `${progressRatio * 100}%` }}></span>
                <span className="pm-bar-thumb" style={{ left: `${progressRatio * 100}%` }}></span>
              </div>

              <div className="pm-times">
                <span className="pm-t-cur">{fmt(currentTime)}</span>
                <span className="pm-hint">
                  {isBuffering ? (
                    <span className="pm-buffering">BUFFERING...</span>
                  ) : (
                    <span className="pm-hint-text">
                      <span className="pm-hint-mouse">SCROLL MOUSE ↕ CHANGE SONG</span>
                      <span className="pm-hint-touch">TAP PREV / NEXT</span>
                    </span>
                  )}
                </span>
                <span className="pm-t-dur">{fmt(duration)}</span>
              </div>
            </div>
          </div>

          {/* NEXT card */}
          <button
            type="button"
            className="pm-card pm-next"
            aria-label="Lagu berikutnya"
            onClick={() => changeTrack(1)}
          >
            <span className="pm-ico" aria-hidden="true">✕</span>
            <span className="pm-meta">
              <span className="pm-title">{nextTrack.title}</span>
              <span className="pm-artist">{nextTrack.artist}</span>
            </span>
            <span className="pm-chip">NEXT</span>
          </button>
        </div>

        {/* Bottom Nav Controls */}
        <div className="pm-nav">
          <button
            type="button"
            className="pm-btn pm-nav-btn pm-nav-prev"
            onClick={() => changeTrack(-1)}
          >
            &lt; PREV
          </button>
          <button
            type="button"
            className="pm-btn pm-nav-btn pm-nav-next"
            onClick={() => changeTrack(1)}
          >
            NEXT &gt;
          </button>
        </div>
      </div>
    </aside>
  );
}
