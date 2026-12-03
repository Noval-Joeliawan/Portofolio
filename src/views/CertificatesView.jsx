import React from "react";
import RansomText from "../components/RansomText";
import SubpageHeader from "../components/SubpageHeader";
import { CERTIFICATES } from "../data/portfolioData";
import { useSound } from "../context/SoundContext";

export default function CertificatesView({ navigateTo, onOpenModal }) {
  const { playHover, playConfirm } = useSound();
  const handleMouseEnter = (e) => {
    if (e.pointerType === "mouse") playHover();
  };

  return (
    <div className="subpage-view-container">
      <SubpageHeader navigateTo={navigateTo} activeView="certificates" />

      {/* Main Content Container */}
      <main className="subpage-content-wrap">
        <div className="section-container">
          <div className="section-header" data-aos="fade-up">
            <div className="section-tag-badge">ACHIEVEMENTS #04</div>
            <h1 className="section-title">
              <RansomText text="CERTIFICATES" className="ransom-target" seed={95} />
            </h1>
            <div className="section-tape">CREDENTIALS REPUTATION</div>
          </div>

          <p className="section-subtitle" data-aos="fade">
            Pencapaian belajar yang sudah diselesaikan dari berbagai platform resmi.
          </p>

          <div id="sertifikat-list" className="p5-cards-grid">
            {CERTIFICATES.map((item) => (
              <div
                key={item.id}
                className="cert-card p5-box"
                data-aos="fade-up"
                onPointerEnter={handleMouseEnter}
              >
                <div className="card-top-bar">
                  <span>LOOT ARCHIVE</span>
                  <span className="card-stamp-mini">VERIFIED</span>
                </div>
                <button
                  type="button"
                  className="card-img-wrap"
                  aria-label={`Perbesar sertifikat ${item.title}`}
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
                </div>
              </div>
            ))}
          </div>

          <div className="section-action-center" data-aos="fade-up">
            <button
              type="button"
              className="p5-btn p5-btn-large"
              onClick={() => navigateTo("gallery", "sertifikat")}
              onPointerEnter={handleMouseEnter}
            >
              <span className="p5-btn-text">LIHAT SEMUA SERTIFIKAT DI GALERI ➔</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
