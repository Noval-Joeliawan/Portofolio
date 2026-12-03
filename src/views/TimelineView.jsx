import React from "react";
import RansomText from "../components/RansomText";
import SubpageHeader from "../components/SubpageHeader";
import { TIMELINE_EVENTS } from "../data/portfolioData";
import { useSound } from "../context/SoundContext";

export default function TimelineView({ navigateTo }) {
  const { playHover } = useSound();
  const handleMouseEnter = (e) => {
    if (e.pointerType === "mouse") playHover();
  };

  return (
    <div className="subpage-view-container">
      <SubpageHeader navigateTo={navigateTo} activeView="timeline" />

      {/* Main Content Container */}
      <main className="subpage-content-wrap">
        <div className="section-container">
          <div className="section-header" data-aos="fade-up">
            <div className="section-tag-badge">CHRONOLOGY #05</div>
            <h1 className="section-title">
              <RansomText text="TIMELINE" className="ransom-target" seed={54} />
            </h1>
            <div className="section-tape">HEIST RECORDS</div>
          </div>

          <div className="timeline" id="timelineContainer">
            {TIMELINE_EVENTS.map((event) => (
              <div
                key={event.title}
                className="timeline-item"
                data-aos="fade-up"
                onPointerEnter={handleMouseEnter}
              >
                <div className="timeline-dot"></div>
                <div className="timeline-content">
                  <span className="timeline-year">{event.year}</span>
                  <h4>{event.title}</h4>
                  <p>{event.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
