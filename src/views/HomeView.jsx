import React, { useState, useEffect } from "react";
import RansomText from "../components/RansomText";
import { useSound } from "../context/SoundContext";

const MENU_ITEMS = [
  { label: "PROJECTS", view: "projects" },
  { label: "SKILLS", view: "skills" },
  { label: "ABOUT", view: "about" },
  { label: "CERTIFICATES", view: "certificates" },
  { label: "TIMELINE", view: "timeline" },
  { label: "GALLERY", view: "gallery" },
  { label: "CONTACT", view: "contact" },
];

function pad(n) {
  return String(n).padStart(2, "0");
}

export default function HomeView({ navigateTo }) {
  const { playHover, playConfirm, isMuted, toggleMute } = useSound();
  const [activeIndex, setActiveIndex] = useState(0);
  const [clockTime, setClockTime] = useState("--:--");

  useEffect(() => {
    function updateClock() {
      const now = new Date();
      setClockTime(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
    }
    updateClock();
    const timer = setInterval(updateClock, 10000);
    return () => clearInterval(timer);
  }, []);

  const select = (idx) => {
    const nextIdx = (idx + MENU_ITEMS.length) % MENU_ITEMS.length;
    if (nextIdx !== activeIndex) {
      playHover();
      setActiveIndex(nextIdx);
    }
  };

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        select(activeIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        select(activeIndex - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        playConfirm();
        navigateTo(MENU_ITEMS[activeIndex].view);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, navigateTo, playConfirm]);

  return (
    <div className="stage" id="home">
      {/* ============ LEFT: identity + menu ============ */}
      <section className="left">
        <div className="left-bg" aria-hidden="true"></div>
        <div className="halftone" aria-hidden="true"></div>

        <div className="tag tag-top-left">PORTFOLIO <span>//</span> NOVAL</div>

        <div className="left-inner">
          <p className="eyebrow">TAKE A LOOK AT MY WORK</p>

          <h1 className="name" aria-label="Noval Joeliawan">
            <RansomText text="NOVAL JOELIAWAN" className="ransom" seed={101} />
          </h1>

          <p className="desc">
            Pelajar SMK Krian 1 Sidoarjo yang sedang membangun kemampuan di dunia web
            development, satu proyek kecil setiap minggu, menggunakan HTML, CSS, dan
            JavaScript.
          </p>

          <nav aria-label="Menu utama">
            <ul className="menu" id="menu">
              {MENU_ITEMS.map((item, idx) => (
                <li
                  key={item.view}
                  className={`menu-item ${idx === activeIndex ? "is-active" : ""}`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") select(idx);
                  }}
                >
                  <a
                    href={`#${item.view}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveIndex(idx);
                      playConfirm();
                      navigateTo(item.view);
                    }}
                    onFocus={() => select(idx)}
                  >
                    <span className="word">
                      <RansomText text={item.label} className="ransom" seed={91 + idx * 37} />
                    </span>
                    <span className="go" aria-hidden="true"><i></i></span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="hints hud-controls-left">
          <span aria-hidden="true"><kbd>↑↓</kbd> SELECT</span>
          <span aria-hidden="true"><kbd>ENTER</kbd> CONFIRM</span>
          <button
            type="button"
            className={`sfx-toggle ${isMuted ? "is-off" : ""}`}
            onClick={toggleMute}
            aria-pressed={!isMuted}
            aria-label={`Efek suara: ${isMuted ? "mati" : "aktif"} (tekan M untuk mengubah)`}
          >
            <kbd>M</kbd> SFX: <b className="sfx-state">{isMuted ? "OFF" : "ON"}</b>
          </button>
        </div>
      </section>

      {/* ============ RIGHT: portrait ============ */}
      <section className="right">
        <div className="right-edge" aria-hidden="true"></div>
        <div className="right-bg" aria-hidden="true">
          <div className="shards" style={{ backgroundImage: `url("${import.meta.env.BASE_URL}assetporto/shards.svg")` }}></div>
        </div>

        <div className="tag tag-top-right">NOVAL <span>·</span> WEB DEVELOPER</div>

        <img
          className="portrait"
          src={`${import.meta.env.BASE_URL}assetporto/noval-cutout.webp`}
          alt="Noval Joeliawan"
          width="913"
          height="950"
        />

        <div className="tag tag-school">SMK KRIAN 1 SIDOARJO</div>

        <div className="status" aria-hidden="true">
          <span id="clock">{clockTime}</span>
          <span className="dash">—</span>
          <span id="counter">{pad(activeIndex + 1)}/{pad(MENU_ITEMS.length)}</span>
        </div>
      </section>
    </div>
  );
}
