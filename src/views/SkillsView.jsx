import React from "react";
import RansomText from "../components/RansomText";
import SubpageHeader from "../components/SubpageHeader";
import { SKILLS_LIST, SKILL_METERS, SKILL_RADAR } from "../data/portfolioData";
import { useSound } from "../context/SoundContext";

export default function SkillsView({ navigateTo }) {
  const { playHover } = useSound();
  const handleMouseEnter = (e) => {
    if (e.pointerType === "mouse") playHover();
  };

  // Pentagon radar calculation parameters
  const W = 520, H = 470, cx = 260, cy = 236, R = 122;
  const ang = (i) => (-90 + i * 72) * (Math.PI / 180);
  const pt = (i, k) => [cx + Math.cos(ang(i)) * R * k, cy + Math.sin(ang(i)) * R * k];
  const fmt = (p) => p[0].toFixed(1) + "," + p[1].toFixed(1);
  const ring = (k) => SKILL_RADAR.map((_, i) => fmt(pt(i, k))).join(" ");
  const star = [0, 2, 4, 1, 3].map((i) => fmt(pt(i, 1))).join(" ");
  const poly = SKILL_RADAR.map((s, i) => fmt(pt(i, s.v / 100))).join(" ");

  const anchors = [
    "translate(-50%,-100%)",
    "translate(-62%,-128%)",
    "translate(-18%,0)",
    "translate(-82%,0)",
    "translate(-38%,-128%)",
  ];
  const labelStyles = ["is-white", "is-black", "is-red", "is-white", "is-black"];

  return (
    <div className="subpage-view-container">
      <SubpageHeader navigateTo={navigateTo} activeView="skills" />

      {/* Main Content Container */}
      <main className="subpage-content-wrap">
        <div className="section-container">
          <div className="section-header" data-aos="fade-up">
            <div className="section-tag-badge">ABILITIES #02</div>
            <h1 className="section-title">
              <RansomText text="SKILLS" className="ransom-target" seed={65} />
            </h1>
            <div className="section-tape">SKILL ARSENAL</div>
          </div>

          <div className="skills-grid card-list">
            {SKILLS_LIST.map((skill) => (
              <div
                key={skill.name}
                className="skill-card p5-box"
                data-aos="fade"
                data-aos-delay={skill.delay}
                onPointerEnter={handleMouseEnter}
              >
                <div className="skill-icon-wrap">
                  <img src={skill.icon} alt={skill.name} loading="lazy" decoding="async" />
                </div>
                <span className="skill-name">{skill.name}</span>
              </div>
            ))}
          </div>

          <div className="skill-stats-row">
            {/* Pentagon Star Radar (Social Stats) */}
            <div className="skill-radar-box p5-box" data-aos="fade">
              <div className="meter-title-bar">
                <span>SOCIAL STATS</span>
                <span>RANK ★</span>
              </div>
              <div className="skill-radar is-in" id="skillRadar">
                <svg
                  className="radar-svg"
                  viewBox={`0 0 ${W} ${H}`}
                  role="img"
                  aria-label="Grafik statistik skill"
                >
                  <polygon className="radar-bg" points={ring(1.1)} />
                  {[0.25, 0.5, 0.75, 1].map((k) => (
                    <polygon key={k} className="radar-ring" points={ring(k)} />
                  ))}
                  <polygon className="radar-star" points={star} />
                  {SKILL_RADAR.map((_, i) => (
                    <line
                      key={i}
                      className="radar-axis"
                      x1={cx}
                      y1={cy}
                      x2={pt(i, 1)[0].toFixed(1)}
                      y2={pt(i, 1)[1].toFixed(1)}
                    />
                  ))}
                  <g className="radar-stat" style={{ transformOrigin: `${cx}px ${cy}px` }}>
                    <polygon className="radar-poly" points={poly} />
                    {SKILL_RADAR.map((s, i) => (
                      <circle
                        key={s.name}
                        className="radar-dot"
                        cx={pt(i, s.v / 100)[0].toFixed(1)}
                        cy={pt(i, s.v / 100)[1].toFixed(1)}
                        r="5.5"
                      />
                    ))}
                  </g>
                </svg>

                {SKILL_RADAR.map((s, i) => {
                  const [x, y] = pt(i, 1.14);
                  return (
                    <div
                      key={s.name}
                      className={`radar-label ${labelStyles[i]}`}
                      style={{
                        left: `${((x / W) * 100).toFixed(2)}%`,
                        top: `${((y / H) * 100).toFixed(2)}%`,
                        transform: `${anchors[i]} rotate(${i % 2 ? 3 : -3}deg)`,
                      }}
                    >
                      <b>{s.name}</b>
                      <small>
                        {s.sub} <i>{s.v}</i>
                      </small>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Meter Stats Section */}
            <div className="skill-meters-box p5-box" data-aos="fade">
              <div className="meter-title-bar">
                <span>PARAMETER STATUS</span>
                <span>GAUGE %</span>
              </div>
              <div className="skill-bars-container" id="skillBarsContainer">
                {SKILL_METERS.map((meter) => (
                  <div key={meter.name} className="skill-bar-item" data-aos="fade-up">
                    <div className="skill-bar-header">
                      <span className="skill-bar-name">{meter.name}</span>
                      <span className="skill-bar-percent">{meter.percent}%</span>
                    </div>
                    <div className="skill-bar-track">
                      <div
                        className="skill-bar-fill"
                        style={{ width: `${meter.percent}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
