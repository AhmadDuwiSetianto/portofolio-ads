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

const getInitialDark = () => {
  if (typeof document === "undefined") return true;
  const attr = document.documentElement.dataset.theme;
  if (attr) return attr === "dark";
  return (localStorage.getItem("theme") || "dark") === "dark";
};

export default function Navbar({
  currentRoute = "#/",
  activeSection = "#hero",
  onThemeChange,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(getInitialDark);
  const [lockedTarget, setLockedTarget] = useState(null);
  const unlockTimerRef = useRef(null);
  const rafScrollRef = useRef(null);

  useEffect(() => {
    const syncThemeFromDom = () => {
      const attr = document.documentElement.dataset.theme;
      if (attr) {
        setIsDark(attr === "dark");
      }
    };
    syncThemeFromDom();

    const observer = new MutationObserver(syncThemeFromDom);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900 && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
      if (rafScrollRef.current) cancelAnimationFrame(rafScrollRef.current);
    };
  }, [menuOpen]);

  const toggleTheme = () => {
    const next = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setIsDark(next === "dark");
    onThemeChange?.(next);
  };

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
        const headerEl = document.querySelector("header");
        const headerOffset = (headerEl?.offsetHeight || 72) + 12;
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
      <header>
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
            chipColor={isDark ? "#131a27" : "#ffffff"}
            activeColor="#c6f806"
            textColor={isDark ? "#e2e8f0" : "#0c1017"}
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
            className="pill icon-pill"
            id="mb"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="ms">{menuOpen ? "close" : "menu"}</span>
          </button>
          <button
            type="button"
            className="pill icon-pill"
            id="theme"
            aria-label={isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
            onClick={toggleTheme}
          >
            <span className="ms">{isDark ? "light_mode" : "dark_mode"}</span>
          </button>
        </div>
      </header>

      <div className={`mp ${menuOpen ? "o" : ""}`} aria-hidden={!menuOpen}>
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={currentVal === item.href ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              navigateItem(item);
            }}
          >
            {item.label}
          </a>
        ))}
        <div className="mp-status mono">
          <i className="dot" />
          Siap Bekerja
        </div>
      </div>
    </>
  );
}
