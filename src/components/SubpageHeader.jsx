import React, { useState, useEffect, useCallback } from "react";
import { useSound } from "../context/SoundContext";

const NAV_ITEMS = [
  { label: "HOME", view: "home", tag: "00" },
  { label: "PROJECTS", view: "projects", tag: "01" },
  { label: "SKILLS", view: "skills", tag: "02" },
  { label: "ABOUT", view: "about", tag: "03" },
  { label: "CERTIFICATES", view: "certificates", tag: "04" },
  { label: "TIMELINE", view: "timeline", tag: "05" },
  { label: "GALLERY", view: "gallery", tag: "06" },
  { label: "CONTACT", view: "contact", tag: "07" },
];

export default function SubpageHeader({
  navigateTo,
  activeView = "",
  role = (
    <>
      NOVAL <span>·</span> WEB DEVELOPER
    </>
  ),
}) {
  const { playHover, playConfirm, playBack } = useSound();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(
    (withSound = false) => {
      if (withSound) playBack();
      setMenuOpen(false);
    },
    [playBack]
  );

  // Close drawer cleanly on Escape before global Escape->home listener runs
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeMenu(true);
      }
    }
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [menuOpen, closeMenu]);

  // Lock background scroll while mobile drawer is open
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [menuOpen]);

  // Ensure menu closes whenever view changes
  useEffect(() => {
    setMenuOpen(false);
  }, [activeView]);

  const handleDesktopHover = () => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      playHover();
    }
  };

  const handleNavClick = (targetView) => {
    setMenuOpen(false);
    if (targetView === activeView) {
      playBack();
      return;
    }
    navigateTo(targetView);
  };

  return (
    <>
      <header className="p5-subpage-header">
        <div className="subpage-header-container">
          <div className="header-left">
            <div className="tag tag-brand">
              PORTFOLIO <span>//</span> NOVAL
            </div>
            <button
              type="button"
              className="p5-back-button"
              title="Kembali ke Menu Utama [ESC]"
              onClick={() => navigateTo("home")}
              onMouseEnter={handleDesktopHover}
            >
              <span className="back-arrow" aria-hidden="true">
                <i></i>
              </span>
              <span className="back-label">BACK TO MENU</span>
              <kbd className="esc-badge">[ESC] BACK</kbd>
            </button>
          </div>

          <div className="header-right">
            <div className="tag tag-role">{role}</div>
            <button
              type="button"
              className={`p5-hamburger-btn ${menuOpen ? "is-open" : ""}`}
              aria-expanded={menuOpen}
              aria-controls="p5-mobile-drawer"
              aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              onClick={() => {
                if (menuOpen) closeMenu(true);
                else {
                  playConfirm();
                  setMenuOpen(true);
                }
              }}
            >
              <span className="hamburger-lines" aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
              </span>
              <span className="hamburger-label">MENU</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        className={`p5-mobile-drawer-backdrop ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
        onClick={() => closeMenu(true)}
      />
      <nav
        id="p5-mobile-drawer"
        className={`p5-mobile-drawer ${menuOpen ? "is-open" : ""}`}
        aria-label="Navigasi Cepat"
        aria-hidden={!menuOpen}
      >
        <div className="p5-drawer-head">
          <span className="p5-drawer-title">PHANTOM NAV // MENU</span>
          <button
            type="button"
            className="p5-drawer-close"
            aria-label="Tutup menu navigasi"
            onClick={() => closeMenu(true)}
          >
            ✕
          </button>
        </div>

        <ul className="p5-drawer-list">
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeView === item.view;
            return (
              <li key={item.view} className="p5-drawer-item">
                <button
                  type="button"
                  className={`p5-drawer-link ${isCurrent ? "is-current" : ""}`}
                  aria-current={isCurrent ? "page" : undefined}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => handleNavClick(item.view)}
                >
                  <span className="p5-drawer-num">{item.tag}</span>
                  <span className="p5-drawer-name">{item.label}</span>
                  <span className="p5-drawer-arrow" aria-hidden="true">
                    {isCurrent ? "●" : "▶"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
