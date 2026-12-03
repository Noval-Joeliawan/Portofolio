import React, { useState, useEffect, useRef, useCallback } from "react";
import AOS from "aos";
import "aos/dist/aos.css";

import { SoundProvider, useSound } from "./context/SoundContext";
import BgFxCursor from "./components/BgFxCursor";
import MusicWidget from "./components/MusicWidget";
import BottomHUD from "./components/BottomHUD";
import ImageModal from "./components/ImageModal";

import HomeView from "./views/HomeView";
import ProjectsView from "./views/ProjectsView";
import SkillsView from "./views/SkillsView";
import AboutView from "./views/AboutView";
import CertificatesView from "./views/CertificatesView";
import TimelineView from "./views/TimelineView";
import GalleryView from "./views/GalleryView";
import ContactView from "./views/ContactView";

import "./home.css";
import "./style.css";
import "./music.css";

const VALID_VIEWS = [
  "home",
  "projects",
  "skills",
  "about",
  "certificates",
  "timeline",
  "gallery",
  "contact",
];

function getInitialView() {
  const hash = window.location.hash.replace(/^#/, "").toLowerCase();
  if (VALID_VIEWS.includes(hash)) return hash;
  const segments = window.location.pathname.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1]?.toLowerCase();
  if (VALID_VIEWS.includes(lastSegment)) return lastSegment;
  return "home";
}

function MainApp() {
  const { playConfirm, playBack } = useSound();
  const [activeView, setActiveView] = useState(getInitialView);
  const [galleryTab, setGalleryTab] = useState("semua");
  const [modalImage, setModalImage] = useState(null);

  const [showBackToTop, setShowBackToTop] = useState(false);

  const overlayRef = useRef(null);
  const progressBarRef = useRef(null);
  const isTransitioningRef = useRef(false);

  // Initialize AOS once with mobile-tuned timings
  useEffect(() => {
    const isMobileOrCoarse =
      window.matchMedia("(max-width: 768px)").matches ||
      window.matchMedia("(pointer: coarse)").matches;
    AOS.init({
      duration: isMobileOrCoarse ? 420 : 700,
      offset: isMobileOrCoarse ? 24 : 80,
      once: true,
      easing: "ease-out-cubic",
      throttleDelay: 99,
      debounceDelay: 50,
    });
  }, []);

  // Safely refresh AOS after DOM updates on view change
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        AOS.refreshHard();
      } catch (err) {
        console.warn("AOS refresh error:", err);
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [activeView]);

  // Global scroll listener using rAF + direct DOM transform (zero React re-render per scroll frame)
  useEffect(() => {
    if (activeView === "home") {
      setShowBackToTop(false);
      return;
    }

    let rafId = 0;

    function updateScrollUI() {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      const shouldShow = scrollTop > 300;
      setShowBackToTop((prev) => (prev === shouldShow ? prev : shouldShow));
    }

    function onScroll() {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScrollUI);
      }
    }

    updateScrollUI();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeView]);

  // Circular Reveal Transition (Top-Right -> Bottom-Left)
  const navigateTo = useCallback(
    (targetView, extraData = null, isPop = false) => {
      const target = VALID_VIEWS.includes(targetView) ? targetView : "home";
      if (target === activeView && !extraData) return;
      if (isTransitioningRef.current) return;

      if (extraData && target === "gallery") {
        setGalleryTab(extraData);
      } else if (target === "gallery" && !extraData) {
        setGalleryTab("semua");
      }

      // 1. Play SFX
      if (target === "home") {
        playBack();
      } else {
        playConfirm();
      }

      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const overlay = overlayRef.current;

      if (calm || !overlay) {
        if (!isPop) {
          const base = import.meta.env.BASE_URL.replace(/\/$/, "");
          const url = target === "home" ? (base ? `${base}/` : "/") : `${base}/${target}`;
          window.history.pushState({ view: target }, "", url);
        }
        setActiveView(target);
        try {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        } catch {
          window.scrollTo(0, 0);
        }
        return;
      }

      isTransitioningRef.current = true;

      // Failsafe: if transition somehow gets stuck, force reset after 1100ms
      const failsafeTimer = setTimeout(() => {
        if (isTransitioningRef.current) {
          if (overlayRef.current) {
            overlayRef.current.classList.remove("is-animating");
            overlayRef.current.style.visibility = "hidden";
            overlayRef.current.style.pointerEvents = "none";
          }
          isTransitioningRef.current = false;
        }
      }, 1100);

      // 2. Expand circular reveal from top-right corner (100% 0%)
      overlay.classList.remove("is-animating");
      overlay.style.visibility = "visible";
      overlay.style.pointerEvents = "auto";
      overlay.style.clipPath = "circle(0% at 100% 0%)";
      void overlay.offsetWidth; // force reflow

      overlay.classList.add("is-animating");
      overlay.style.clipPath = "circle(150% at 100% 0%)";

      // 3. Screen is completely covered after 450ms
      setTimeout(() => {
        if (!isPop) {
          const base = import.meta.env.BASE_URL.replace(/\/$/, "");
          const url = target === "home" ? (base ? `${base}/` : "/") : `${base}/${target}`;
          window.history.pushState({ view: target }, "", url);
        }
        setActiveView(target);
        try {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        } catch {
          window.scrollTo(0, 0);
        }

        // 4. Move origin to bottom-left corner (0% 100%) and shrink
        overlay.classList.remove("is-animating");
        overlay.style.clipPath = "circle(150% at 0% 100%)";
        void overlay.offsetWidth;

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            overlay.classList.add("is-animating");
            overlay.style.clipPath = "circle(0% at 0% 100%)";
          });
        });

        setTimeout(() => {
          clearTimeout(failsafeTimer);
          overlay.classList.remove("is-animating");
          overlay.style.visibility = "hidden";
          overlay.style.pointerEvents = "none";
          isTransitioningRef.current = false;
        }, 450 + 50);
      }, 450);
    },
    [activeView, playBack, playConfirm]
  );

  // Sync with browser back/forward buttons (popstate)
  useEffect(() => {
    function onPopState(e) {
      const stateView = e.state?.view;
      const hash = window.location.hash.replace(/^#/, "").toLowerCase();
      const segments = window.location.pathname.split("/").filter(Boolean);
      const lastSegment = segments[segments.length - 1]?.toLowerCase();
      const target = stateView || hash || (VALID_VIEWS.includes(lastSegment) ? lastSegment : "home");
      navigateTo(target, null, true);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [navigateTo]);

  // Keyboard Escape: return to 'home' when on any subpage
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape" && activeView !== "home") {
        if (!modalImage) {
          navigateTo("home");
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeView, modalImage, navigateTo]);

  return (
    <>
      {/* Persistent Global Components (never unmounted) */}
      <BgFxCursor />
      <MusicWidget />

      {/* Iris wipe transition overlay */}
      <div
        ref={overlayRef}
        className="p5-page-transition-overlay p5-fx-keep"
        aria-hidden="true"
      />

      {/* Scroll Progress & Back-to-Top button (subpages) */}
      {activeView !== "home" && (
        <>
          <div ref={progressBarRef} className="scroll-progress" />
          <button
            type="button"
            className={`p5-back-to-top ${showBackToTop ? "visible" : ""}`}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
          >
            <span>▲</span>
          </button>
        </>
      )}

      {/* Main Container View Switcher */}
      <div className={`p5-app-root ${activeView === "home" ? "is-home" : "is-subpage"}`}>
        {activeView !== "home" && (
          <div className="p5-subpage-bg-layers" aria-hidden="true">
            <div className="p5-bg-stripes" />
            <div
              className="p5-bg-shards"
              style={{ backgroundImage: `url("${import.meta.env.BASE_URL}assetporto/shards.svg")` }}
            />
            <div className="p5-halftone-bg" />
          </div>
        )}

        {activeView === "home" && <HomeView navigateTo={navigateTo} />}
        {activeView === "projects" && (
          <ProjectsView navigateTo={navigateTo} onOpenModal={setModalImage} />
        )}
        {activeView === "skills" && <SkillsView navigateTo={navigateTo} />}
        {activeView === "about" && <AboutView navigateTo={navigateTo} />}
        {activeView === "certificates" && (
          <CertificatesView navigateTo={navigateTo} onOpenModal={setModalImage} />
        )}
        {activeView === "timeline" && <TimelineView navigateTo={navigateTo} />}
        {activeView === "gallery" && (
          <GalleryView
            navigateTo={navigateTo}
            initialTab={galleryTab}
            onOpenModal={setModalImage}
          />
        )}
        {activeView === "contact" && <ContactView navigateTo={navigateTo} />}

        {activeView !== "home" && <BottomHUD isHome={activeView === "home"} />}
      </div>

      {/* Global Image Preview Modal */}
      <ImageModal
        isOpen={Boolean(modalImage)}
        imageSrc={modalImage}
        onClose={() => setModalImage(null)}
      />
    </>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Critical rendering error caught by Persona 5 ErrorBoundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            backgroundColor: "#0b090a",
            color: "#ffffff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            padding: "24px",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              color: "#d90429",
              fontFamily: "'Anton', sans-serif",
              fontSize: "2.5rem",
              letterSpacing: "2px",
              marginBottom: "12px",
            }}
          >
            [MISSION INTERRUPTED]
          </h1>
          <p
            style={{
              maxWidth: "540px",
              fontSize: "1rem",
              lineHeight: 1.6,
              color: "#cccccc",
              marginBottom: "28px",
            }}
          >
            Terjadi kendala rendering saat memuat halaman ini.
            Tekan tombol di bawah untuk kembali ke menu utama Leblanc.
          </p>
          <button
            type="button"
            style={{
              padding: "14px 32px",
              background: "#d90429",
              color: "#ffffff",
              border: "none",
              fontWeight: 800,
              fontSize: "1rem",
              cursor: "pointer",
              letterSpacing: "1px",
              boxShadow: "4px 4px 0 #000",
              clipPath: "polygon(12px 0, 100% 0, calc(100% - 12px) 100%, 0 100%)",
            }}
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.href = "/";
            }}
          >
            RETURN TO MENU ➔
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <SoundProvider>
        <MainApp />
      </SoundProvider>
    </ErrorBoundary>
  );
}
