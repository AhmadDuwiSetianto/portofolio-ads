import { useEffect, useState } from "react";

export const NAV_ITEMS = [
  { href: "#hero", label: "Home", type: "section" },
  { href: "#about", label: "About", type: "section" },
  { href: "#skills", label: "Skills", type: "section" },
  { href: "#/certificates", label: "Certificates", type: "route" },
  { href: "#/projects", label: "Projects", type: "route" },
  { href: "#experience", label: "Experience", type: "section" },
  { href: "#contact", label: "Contact", type: "section" },
];

export default function Navbar({
  currentRoute = "#/",
  activeSection = "#hero",
  onThemeChange,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const dark =
      (saved ||
        (window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light")) === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    setIsDark(dark);
    onThemeChange?.(dark ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const next = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setIsDark(next === "dark");
    onThemeChange?.(next);
  };

  const navigateItem = (item) => {
    setMenuOpen(false);
    if (!item) return;

    if (item.type === "route") {
      window.location.hash = item.href;
      return;
    }

    const targetId = item.href;
    if (window.location.hash.startsWith("#/") && window.location.hash !== "#/") {
      window.location.hash = "#/";
      setTimeout(() => {
        document.querySelector(targetId)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    } else {
      document.querySelector(targetId)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const getCurrentValue = () => {
    if (currentRoute.startsWith("#/certificates")) return "#/certificates";
    if (currentRoute.startsWith("#/projects")) return "#/projects";
    if (currentRoute === "" || currentRoute === "#/") {
      return activeSection === "#hero" ? "#/" : activeSection;
    }
    return "#/";
  };

  const currentVal = getCurrentValue();

  return (
    <>
      <header>
        <a className="pill brand-pill header-left" href="#/">
          ADS
        </a>

        <nav className="pill header-center" id="desktop-nav">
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
        </nav>

        <div className="header-right">
          <span className="pill mono" id="av">
            <i className="dot" />
            Available for work
          </span>
          <button
            className="pill icon-pill"
            id="mb"
            aria-label="Open menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="ms">{menuOpen ? "close" : "menu"}</span>
          </button>
          <button
            className="pill icon-pill"
            id="theme"
            aria-label="Switch theme"
            onClick={toggleTheme}
          >
            <span className="ms">contrast</span>
          </button>
        </div>
      </header>

      <div className={`mp ${menuOpen ? "o" : ""}`}>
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
          Available for work
        </div>
      </div>
    </>
  );
}