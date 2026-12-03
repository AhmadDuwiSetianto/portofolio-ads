import { useEffect, useRef, useState } from "react";
import JellyRadio from "./JellyRadio";

export const NAV_ITEMS = [
  { href: "#hero", label: "Beranda", type: "section" },
  { href: "#about", label: "Profil", type: "section" },
  { href: "#skills", label: "Keahlian", type: "section" },
  {
    href: "#/certificates",
    sectionId: "#certificates",
    label: "Sertifikat",
    type: "route",
  },
  {
    href: "#/projects",
    sectionId: "#projects",
    label: "Proyek",
    type: "route",
  },
  {
    href: "#/experience",
    sectionId: "#experience",
    label: "Riwayat",
    type: "route",
  },
  { href: "#contact", label: "Kontak", type: "section" },
];

export default function Navbar({
  currentRoute = "#/",
  activeSection = "#hero",
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [lockedTarget, setLockedTarget] = useState(null);
  const unlockTimerRef = useRef(null);
  const rafScrollRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = "dark";
    localStorage.setItem("theme", "dark");
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 960) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
      if (rafScrollRef.current) cancelAnimationFrame(rafScrollRef.current);
    };
  }, []);

  const scrollToSection = (targetId) => {
    if (rafScrollRef.current) cancelAnimationFrame(rafScrollRef.current);

    if (targetId === "#hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    let attempts = 0;
    const tryScroll = () => {
      attempts += 1;
      const el = document.querySelector(targetId);
      if (el) {
        const headerEl = document.querySelector("header.ads-site-header");
        const headerOffset = (headerEl?.offsetHeight || 72) + 16;
        const top =
          el.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        return;
      }
      if (attempts < 25) {
        rafScrollRef.current = requestAnimationFrame(tryScroll);
      }
    };

    tryScroll();
  };

  const goToRoute = (routeHash) => {
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
    if (rafScrollRef.current) cancelAnimationFrame(rafScrollRef.current);
    setLockedTarget(null);

    if (window.location.hash !== routeHash) {
      window.location.hash = routeHash;
    } else {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const navigateItem = (item) => {
    setMenuOpen(false);
    if (!item) return;

    if (item.type === "route") {
      goToRoute(item.href);
      return;
    }

    const targetId = item.href;

    setLockedTarget(targetId);
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
    unlockTimerRef.current = setTimeout(() => {
      setLockedTarget(null);
    }, 1250);

    const isOnSubpage =
      window.location.hash.startsWith("#/") && window.location.hash !== "#/";

    if (isOnSubpage) {
      window.location.hash = "#/";
      rafScrollRef.current = requestAnimationFrame(() => {
        scrollToSection(targetId);
      });
    } else {
      scrollToSection(targetId);
    }
  };

  const getCurrentValue = () => {
    const activeHash = window.location.hash || currentRoute || "#/";

    if (activeHash.startsWith("#/certificates")) return "#/certificates";
    if (activeHash.startsWith("#/projects")) return "#/projects";
    if (activeHash.startsWith("#/experience")) return "#/experience";

    if (lockedTarget) return lockedTarget;

    if (activeHash === "" || activeHash === "#/") {
      if (activeSection === "#certificates") return "#/certificates";
      if (activeSection === "#projects") return "#/projects";
      if (activeSection === "#experience") return "#/experience";
      const matched = NAV_ITEMS.find((it) => it.href === activeSection);
      return matched ? matched.href : "#hero";
    }

    return "#hero";
  };

  const currentVal = getCurrentValue();

  const jellyItems = NAV_ITEMS.map((item) => ({
    value: item.href,
    label: item.label,
  }));

  return (
    <>
      <style>{`
        header.ads-site-header {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          width: 100% !important;
          z-index: 1000 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          padding: 14px 24px !important;
          box-sizing: border-box !important;
          background: transparent !important;
          background-image: none !important;
          border: none !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          pointer-events: none;
        }

        header.ads-site-header .header-left,
        header.ads-site-header .header-center,
        header.ads-site-header .header-right {
          pointer-events: auto !important;
        }

        header.ads-site-header .header-right {
          display: inline-flex !important;
          align-items: center !important;
          gap: 10px !important;
          position: relative;
          z-index: 1002;
        }

        #mb.ads-mobile-toggle {
          display: none !important;
          align-items: center !important;
          justify-content: center !important;
          width: 42px !important;
          height: 42px !important;
          padding: 0 !important;
          border-radius: 999px !important;
          background: #10141d !important;
          border: 1px solid rgba(255, 255, 255, 0.16) !important;
          color: #f8fafc !important;
          cursor: pointer !important;
          touch-action: manipulation !important;
          -webkit-tap-highlight-color: transparent !important;
          position: relative;
          z-index: 1003;
          transition: border-color 0.2s ease, color 0.2s ease !important;
        }

        #mb.ads-mobile-toggle:hover,
        #mb.ads-mobile-toggle[aria-expanded="true"] {
          border-color: #c6f806 !important;
          color: #c6f806 !important;
        }

        /* =========================================================
           JARAK AMAN NAVBAR UNTUK SEMUA HALAMAN SUBPAGE & DETAIL
           (Sertifikat, Detail Sertifikat, Proyek, Detail Proyek, Riwayat, dll)
           ========================================================= */
        body .subpage-shell,
        body .story-flow section.subpage-shell,
        body main.story-flow > section:first-child:not(#about),
        body main:not(.story-flow) > section:first-of-type,
        body main:not(.story-flow) > div:first-of-type {
          padding-top: 112px !important;
        }

        @media (max-width: 960px) {
          header.ads-site-header {
            padding: 12px 16px !important;
            background: transparent !important;
            background-image: none !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
            box-shadow: none !important;
          }

          header.ads-site-header #desktop-nav {
            display: none !important;
          }

          header.ads-site-header #av {
            display: inline-flex !important;
            height: 36px !important;
            padding: 0 11px !important;
            font-size: 11px !important;
          }

          #mb.ads-mobile-toggle {
            display: inline-flex !important;
          }

          body .subpage-shell,
          body .story-flow section.subpage-shell,
          body main.story-flow > section:first-child:not(#about),
          body main:not(.story-flow) > section:first-of-type,
          body main:not(.story-flow) > div:first-of-type {
            padding-top: 104px !important;
          }
        }

        @media (min-width: 961px) {
          header.ads-site-header #desktop-nav {
            display: flex !important;
          }

          #mb.ads-mobile-toggle {
            display: none !important;
          }

          .ads-mp-drawer,
          .ads-mp-backdrop {
            display: none !important;
          }
        }

        .ads-mp-backdrop {
          position: fixed;
          inset: 0;
          z-index: 998;
          background: rgba(4, 7, 12, 0.72);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.22s ease;
        }

        .ads-mp-backdrop.is-open {
          opacity: 1;
          pointer-events: auto;
        }

        .ads-mp-drawer {
          position: fixed !important;
          top: 66px !important;
          left: 16px !important;
          right: 16px !important;
          z-index: 999 !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 6px !important;
          padding: 14px !important;
          border-radius: 18px !important;
          background: rgba(13, 17, 23, 0.98) !important;
          border: 1px solid rgba(255, 255, 255, 0.14) !important;
          box-shadow: 0 24px 52px rgba(0, 0, 0, 0.85) !important;
          backdrop-filter: blur(16px) !important;
          -webkit-backdrop-filter: blur(16px) !important;
          opacity: 0 !important;
          visibility: hidden !important;
          transform: translateY(-10px) scale(0.98) !important;
          pointer-events: none !important;
          transition:
            opacity 0.22s ease,
            transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
            visibility 0.22s ease !important;
        }

        .ads-mp-drawer.is-open {
          opacity: 1 !important;
          visibility: visible !important;
          transform: translateY(0) scale(1) !important;
          pointer-events: auto !important;
        }

        .ads-mp-link {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          padding: 12px 14px !important;
          border-radius: 12px !important;
          font-size: 14.5px !important;
          font-weight: 400 !important;
          color: #f8fafc !important;
          background: rgba(255, 255, 255, 0.03) !important;
          text-decoration: none !important;
          transition: background-color 0.18s ease, color 0.18s ease !important;
        }

        .ads-mp-link:hover {
          background: rgba(198, 248, 6, 0.14) !important;
          color: #ffffff !important;
        }

        .ads-mp-link.is-active {
          background: #c6f806 !important;
          color: #07090d !important;
          font-weight: 500 !important;
        }

        .ads-mp-status {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 8px !important;
          margin-top: 6px !important;
          padding: 12px 14px 4px !important;
          border-top: 1px solid rgba(255, 255, 255, 0.1) !important;
          font-size: 12px !important;
          color: #cbd5e1 !important;
        }
      `}</style>

      <header className="ads-site-header">
        <a
          className="pill brand-pill header-left"
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            navigateItem(NAV_ITEMS[0]);
          }}
        >
          ADS
        </a>

        <nav
          className="header-center"
          id="desktop-nav"
          aria-label="Navigasi Utama"
          style={{
            background: "transparent",
            border: "none",
            boxShadow: "none",
            padding: 0,
            overflow: "visible",
          }}
        >
          <JellyRadio
            items={jellyItems}
            value={currentVal}
            onChange={(val) => {
              const found = NAV_ITEMS.find((it) => it.href === val);
              if (found) {
                navigateItem(found);
              } else if (val && val.startsWith("#/")) {
                goToRoute(val);
              }
            }}
            chipColor="#131a27"
            activeColor="#c6f806"
            textColor="#e2e8f0"
            activeTextColor="#0c1017"
            size="md"
            gap={8}
            radius={20}
            swell={0.18}
            barge={6}
            shrink={0.05}
            jelly={1}
            bounce={0.25}
            stagger={22}
            stiffness={580}
            ariaLabel="Navigasi Desktop"
          />
        </nav>

        <div className="header-right">
          <span className="pill mono" id="av">
            <i className="dot" />
            Siap Bekerja
          </span>
          <button
            type="button"
            className="pill icon-pill ads-mobile-toggle"
            id="mb"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
          >
            <span className="ms" style={{ fontSize: 21 }} aria-hidden="true">
              {menuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </header>

      <div
        className={`ads-mp-backdrop ${menuOpen ? "is-open" : ""}`}
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
      />

      <nav
        id="mobile-nav-drawer"
        className={`mp ads-mp-drawer ${menuOpen ? "o is-open" : ""}`}
        aria-label="Navigasi Mobile"
        aria-hidden={!menuOpen}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = currentVal === item.href;
          return (
            <a
              key={item.href}
              href={item.href}
              className={isActive ? "active ads-mp-link is-active" : "ads-mp-link"}
              onClick={(e) => {
                e.preventDefault();
                navigateItem(item);
              }}
            >
              <span>{item.label}</span>
              <span
                className="ms"
                style={{ fontSize: 16, opacity: isActive ? 1 : 0.45 }}
                aria-hidden="true"
              >
                {isActive ? "radio_button_checked" : "chevron_right"}
              </span>
            </a>
          );
        })}

        <div className="mp-status ads-mp-status mono">
          <i className="dot" />
          <span>Status: Siap Bekerja</span>
        </div>
      </nav>
    </>
  );
}