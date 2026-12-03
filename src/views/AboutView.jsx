import React, { useState, useEffect, useRef } from "react";
import RansomText from "../components/RansomText";
import SubpageHeader from "../components/SubpageHeader";
import { JRPG_DIALOGUES } from "../data/portfolioData";
import { useSound } from "../context/SoundContext";

export default function AboutView({ navigateTo }) {
  const { playHover, playBlip, playConfirm } = useSound();
  const handleMouseEnter = (e) => {
    if (e.pointerType === "mouse") playHover();
  };
  const [lineIndex, setLineIndex] = useState(0);
  const [charPos, setCharPos] = useState(0);
  const [isTyping, setIsTyping] = useState(true);

  const timerRef = useRef(null);
  const countRef = useRef(0);

  const currentLine = JRPG_DIALOGUES[lineIndex];

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) {
      setCharPos(currentLine.length);
      setIsTyping(false);
      return;
    }

    setCharPos(0);
    setIsTyping(true);
    countRef.current = 0;

    let index = 0;
    function tick() {
      index++;
      setCharPos(index);
      const ch = currentLine[index - 1];
      if (ch && ch !== " " && ++countRef.current % 2 === 0) {
        playBlip();
      }

      if (index < currentLine.length) {
        timerRef.current = setTimeout(tick, /[.,!?:]/.test(ch) ? 150 : 26);
      } else {
        setIsTyping(false);
      }
    }

    timerRef.current = setTimeout(tick, 120);
    return () => clearTimeout(timerRef.current);
  }, [lineIndex, currentLine, playBlip]);

  const advanceDialogue = () => {
    if (isTyping) {
      clearTimeout(timerRef.current);
      setCharPos(currentLine.length);
      setIsTyping(false);
    } else {
      playConfirm();
      setLineIndex((prev) => (prev + 1) % JRPG_DIALOGUES.length);
    }
  };

  return (
    <div className="subpage-view-container">
      <SubpageHeader navigateTo={navigateTo} activeView="about" />

      {/* Main Content Container */}
      <main className="subpage-content-wrap">
        <div className="section-container">
          <div className="section-header" data-aos="fade-up">
            <div className="section-tag-badge">PROFILE FILE #01</div>
            <h1 className="section-title">
              <RansomText text="ABOUT" className="ransom-target" seed={88} />
            </h1>
            <div className="section-tape">CONFIDENTIAL INTEL</div>
          </div>

          {/* JRPG Dialogue Box */}
          <div className="jrpg-dialog" id="jrpgDialog" data-aos="fade-up">
            <div className="jrpg-portrait" aria-hidden="true">
              <span className="jrpg-frame"></span>
              <img src={`${import.meta.env.BASE_URL}assetporto/noval-cutout.webp`} alt="Noval" />
            </div>
            <div className="jrpg-name">NOVAL // PHANTOM DEV</div>
            <div
              className={`jrpg-box ${!isTyping ? "is-done" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Lanjutkan dialog"
              onClick={advanceDialogue}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  advanceDialogue();
                }
              }}
            >
              <p className="jrpg-text" id="jrpgText" aria-live="polite">
                {currentLine.slice(0, charPos)}
              </p>
              <div className="jrpg-foot">
                <span className="jrpg-page" id="jrpgPage">
                  {lineIndex + 1}/{JRPG_DIALOGUES.length}
                </span>
                <button
                  type="button"
                  className="jrpg-next"
                  id="jrpgNext"
                  onClick={(e) => {
                    e.stopPropagation();
                    advanceDialogue();
                  }}
                  onPointerEnter={handleMouseEnter}
                >
                  {!isTyping && lineIndex === JRPG_DIALOGUES.length - 1 ? "REPLAY ↺" : "NEXT ▶"}
                </button>
              </div>
            </div>
          </div>

          <div className="about-grid">
            <div className="about-card p5-box" data-aos="fade">
              <p className="about-bio">
                Saya <strong>Noval Joeliawan</strong>, seorang pelajar <em>SMK Krian 1 Sidoarjo</em> yang sedang
                belajar web development. Saat ini saya fokus mempelajari HTML, CSS,
                dan JavaScript, serta mencoba membuat proyek-proyek sederhana untuk
                meningkatkan kemampuan. Saya suka bereksperimen dengan desain website
                dan antarmuka yang menarik, serta selalu ingin belajar hal baru di
                dunia teknologi. Tujuan saya adalah menjadi developer yang kreatif dan
                bisa membuat website yang bermanfaat bagi banyak orang.
              </p>
            </div>

            <div className="about-highlights-col" data-aos="fade-up">
              <div className="highlight-item p5-box" onPointerEnter={handleMouseEnter}>
                <div className="highlight-icon">🎓</div>
                <div className="highlight-info">
                  <span className="highlight-label">INSTITUSI</span>
                  <span className="highlight-val">SMK Krian 1 Sidoarjo</span>
                </div>
              </div>

              <div className="highlight-item p5-box" onPointerEnter={handleMouseEnter}>
                <div className="highlight-icon">💻</div>
                <div className="highlight-info">
                  <span className="highlight-label">CORE STACK</span>
                  <span className="highlight-val">HTML • CSS • JavaScript</span>
                </div>
              </div>

              <div className="highlight-item p5-box" onPointerEnter={handleMouseEnter}>
                <div className="highlight-icon">🎯</div>
                <div className="highlight-info">
                  <span className="highlight-label">MAIN FOCUS</span>
                  <span className="highlight-val">Creative Web Development</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
