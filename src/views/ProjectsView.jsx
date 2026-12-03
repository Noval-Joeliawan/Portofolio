import React from "react";
import RansomText from "../components/RansomText";
import SubpageHeader from "../components/SubpageHeader";
import { PROJECTS } from "../data/portfolioData";
import { useSound } from "../context/SoundContext";

export default function ProjectsView({ navigateTo, onOpenModal }) {
  const { playHover, playConfirm } = useSound();
  const handleMouseEnter = (e) => {
    if (e.pointerType === "mouse") playHover();
  };

  return (
    <div className="subpage-view-container">
      <SubpageHeader navigateTo={navigateTo} activeView="projects" />

      {/* Main Content Container */}
      <main className="subpage-content-wrap">
        <div className="section-container">
          <div className="section-header" data-aos="fade-up">
            <div className="section-tag-badge">MISSION LOG #03</div>
            <h1 className="section-title">
              <RansomText text="PROJECTS" className="ransom-target" seed={77} />
            </h1>
            <div className="section-tape">TARGET CLEARED</div>
          </div>
          <p className="section-subtitle" data-aos="fade">
            Hasil eksperimen dan latihan coding yang telah diselesaikan.
          </p>

          <div id="proyek-list" className="p5-cards-grid">
            {PROJECTS.map((item) => (
              <div
                key={item.id}
                className="project-card p5-box"
                data-aos="fade-up"
                onPointerEnter={handleMouseEnter}
              >
                <div className="card-top-bar">
                  <span>TARGET MISSION</span>
                  <span className="card-stamp-mini">CLEARED</span>
                </div>
                <button
                  type="button"
                  className="card-img-wrap"
                  aria-label={`Perbesar gambar ${item.title}`}
                  onClick={() => {
                    playConfirm();
                    onOpenModal(item.image);
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
                <div className="card-body">
                  <div className="card-title">{item.title}</div>
                  {item.description && <div className="card-desc">{item.description}</div>}
                  {item.tags && item.tags.length > 0 && (
                    <div className="card-tags">
                      {item.tags.map((tag) => (
                        <span key={tag} className="card-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="card-actions">
                    <a
                      className="p5-action p5-action-demo"
                      href={item.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (item.demoUrl === "#") e.preventDefault();
                        playConfirm();
                      }}
                    >
                      <span>PLAY DEMO ▶</span>
                    </a>
                    <a
                      className="p5-action p5-action-repo"
                      href={item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playConfirm()}
                    >
                      <span>GITHUB ↗</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="section-action-center" data-aos="fade-up">
            <button
              type="button"
              className="p5-btn p5-btn-large"
              onClick={() => navigateTo("gallery", "proyek")}
              onPointerEnter={handleMouseEnter}
            >
              <span className="p5-btn-text">BUKA SEMUA PROYEK DI GALERI ➔</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
