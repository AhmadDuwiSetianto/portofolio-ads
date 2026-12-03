import { useMemo } from "react";

export default function Footer2({ onSmoothAnchor, themeMode = "dark" }) {
  const navLinks = useMemo(
    () => [
      { label: "Beranda", href: "#hero", type: "anchor" },
      { label: "Tentang", href: "#about", type: "anchor" },
      { label: "Keahlian", href: "#skills", type: "anchor" },
      { label: "Sertifikasi", href: "#/certificates", type: "route" },
      { label: "Portofolio", href: "#/projects", type: "route" },
      { label: "Riwayat", href: "#/experience", type: "route" },
      { label: "Kontak", href: "#contact", type: "anchor" },
    ],
    [],
  );

  const socialLinks = useMemo(
    () => [
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/ahmad-duwi-setianto-47970228b/",
        icon: "work",
      },
      {
        label: "GitHub",
        href: "https://github.com/AhmadDuwiSetianto",
        icon: "code",
      },
      {
        label: "WhatsApp",
        href: "https://wa.me/6285640636177",
        icon: "chat",
      },
      {
        label: "Email",
        href: "mailto:setiantoahamad02@gmail.com",
        icon: "mail",
      },
    ],
    [],
  );

  const handleLinkClick = (e, item) => {
    if (item.type === "anchor" && typeof onSmoothAnchor === "function") {
      onSmoothAnchor(e, item.href, 1.05);
    }
  };

  return (
    <footer
      className="rb-footer2-wrap"
      data-theme={themeMode}
      aria-label="Footer"
    >
      <style>{`
        .rb-footer2-wrap {
          position: relative;
          width: 100%;
          overflow: hidden;
          margin-top: 48px;
          padding: 72px 20px 44px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background: #070a0f;
          color: #f8fafc;
          isolation: isolate;
        }

        /* Background image layer + atmospheric mesh */
        .rb-footer2-bg {
          position: absolute;
          inset: 0;
          z-index: -2;
          background-image:
            radial-gradient(ellipse 75% 65% at 50% 0%, rgba(132, 204, 22, 0.24) 0%, rgba(16, 185, 129, 0.08) 45%, transparent 78%),
            url("/images/footer-bg.webp"),
            linear-gradient(180deg, rgba(7, 10, 15, 0.65) 0%, rgba(7, 10, 15, 0.96) 100%);
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          opacity: 0.92;
          transform: scale(1.02);
        }

        /* Soft vignette overlay agar teks di tengah selalu kontras */
        .rb-footer2-overlay {
          position: absolute;
          inset: 0;
          z-index: -1;
          background:
            radial-gradient(circle at 50% 35%, rgba(132, 204, 22, 0.12), transparent 60%),
            linear-gradient(
              to bottom,
              rgba(7, 10, 15, 0.72) 0%,
              rgba(7, 10, 15, 0.86) 55%,
              rgba(7, 10, 15, 0.98) 100%
            );
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
        }

        .rb-footer2-inner {
          max-width: 820px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 24px;
        }

        .rb-footer2-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: inherit;
        }

        .rb-footer2-dot {
          width: 10px;
          height: 10px;
          border-radius: 999px;
          background: var(--lime, #a3e635);
          box-shadow: 0 0 14px rgba(163, 230, 53, 0.75);
        }

        .rb-footer2-name {
          font-size: 18px;
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        .rb-footer2-tagline {
          max-width: 520px;
          margin: -8px 0 0;
          font-size: 13.5px;
          line-height: 1.6;
          color: rgba(203, 213, 225, 0.78);
        }

        .rb-footer2-nav {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 10px 22px;
          padding: 0;
          margin: 4px 0 0;
          list-style: none;
        }

        .rb-footer2-nav a {
          font-size: 13.5px;
          font-weight: 500;
          color: rgba(226, 232, 240, 0.85);
          text-decoration: none;
          transition: color 0.2s ease, transform 0.2s ease;
        }

        .rb-footer2-nav a:hover {
          color: var(--lime, #a3e635);
        }

        .rb-footer2-socials {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 12px;
        }

        .rb-footer2-social-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 14px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 500;
          color: #e2e8f0;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          text-decoration: none;
          transition: all 0.22s ease;
        }

        .rb-footer2-social-btn:hover {
          color: #070a0f;
          background: var(--lime, #a3e635);
          border-color: var(--lime, #a3e635);
          transform: translateY(-2px);
        }

        .rb-footer2-divider {
          width: 100%;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.12) 50%,
            transparent 100%
          );
          margin: 4px 0 0;
        }

        .rb-footer2-bottom {
          width: 100%;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 10px 20px;
          font-size: 12px;
          color: rgba(148, 163, 184, 0.85);
        }

        .rb-footer2-top-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: var(--lime, #a3e635);
          text-decoration: none;
          font-weight: 500;
          transition: opacity 0.2s ease;
        }

        .rb-footer2-top-btn:hover {
          opacity: 0.8;
        }

        /* =========================================
           LIGHT MODE OVERRIDES
           ========================================= */
        html[data-theme="light"] .rb-footer2-wrap {
          border-top: 1px solid rgba(15, 23, 42, 0.1);
          background: #f1f5f9;
          color: #0f172a;
        }

        html[data-theme="light"] .rb-footer2-bg {
          background-image:
            radial-gradient(ellipse 75% 65% at 50% 0%, rgba(132, 204, 22, 0.22) 0%, rgba(16, 185, 129, 0.08) 45%, transparent 78%),
            url("/images/footer-bg.webp"),
            linear-gradient(180deg, rgba(248, 250, 252, 0.72) 0%, rgba(241, 245, 249, 0.96) 100%);
        }

        html[data-theme="light"] .rb-footer2-overlay {
          background:
            radial-gradient(circle at 50% 35%, rgba(132, 204, 22, 0.1), transparent 60%),
            linear-gradient(
              to bottom,
              rgba(248, 250, 252, 0.76) 0%,
              rgba(241, 245, 249, 0.88) 55%,
              rgba(241, 245, 249, 0.98) 100%
            );
        }

        html[data-theme="light"] .rb-footer2-dot {
          background: #4d7c0f;
          box-shadow: 0 0 12px rgba(77, 124, 15, 0.45);
        }

        html[data-theme="light"] .rb-footer2-tagline {
          color: #475569;
        }

        html[data-theme="light"] .rb-footer2-nav a {
          color: #334155;
        }

        html[data-theme="light"] .rb-footer2-nav a:hover {
          color: #4d7c0f;
        }

        html[data-theme="light"] .rb-footer2-social-btn {
          color: #0f172a;
          background: rgba(255, 255, 255, 0.85);
          border: 1px solid rgba(15, 23, 42, 0.12);
        }

        html[data-theme="light"] .rb-footer2-social-btn:hover {
          color: #ffffff;
          background: #4d7c0f;
          border-color: #4d7c0f;
        }

        html[data-theme="light"] .rb-footer2-divider {
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(15, 23, 42, 0.12) 50%,
            transparent 100%
          );
        }

        html[data-theme="light"] .rb-footer2-bottom {
          color: #475569;
        }

        html[data-theme="light"] .rb-footer2-top-btn {
          color: #4d7c0f;
        }

        @media (max-width: 640px) {
          .rb-footer2-wrap {
            padding: 54px 16px 36px;
          }
          .rb-footer2-nav {
            gap: 10px 16px;
          }
          .rb-footer2-social-btn {
            padding: 7px 12px;
            font-size: 12px;
          }
        }
      `}</style>

      <div className="rb-footer2-bg" aria-hidden="true" />
      <div className="rb-footer2-overlay" aria-hidden="true" />

      <div className="rb-footer2-inner">
        <a
          href="#/"
          className="rb-footer2-brand"
          onClick={(e) => {
            if (typeof onSmoothAnchor === "function") {
              onSmoothAnchor(e, "#/", 1.05);
            }
          }}
        >
          <span className="rb-footer2-dot" aria-hidden="true" />
          <span className="rb-footer2-name">Ahmad Duwi Setianto</span>
        </a>

        <p className="rb-footer2-tagline">
          Lulusan S1 Teknologi Informasi ITSNU Pekalongan · Pengembangan
          Aplikasi Web, Pengelolaan Dokumen, Pengolahan Data &amp; Administrasi.
        </p>

        <ul className="rb-footer2-nav">
          {navLinks.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                onClick={(e) => handleLinkClick(e, item)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="rb-footer2-socials">
          {socialLinks.map((soc) => (
            <a
              key={soc.label}
              href={soc.href}
              target={soc.href.startsWith("http") ? "_blank" : undefined}
              rel={
                soc.href.startsWith("http") ? "noopener noreferrer" : undefined
              }
              className="rb-footer2-social-btn"
              aria-label={soc.label}
            >
              <span className="ms" style={{ fontSize: 15 }} aria-hidden="true">
                {soc.icon}
              </span>
              <span>{soc.label}</span>
            </a>
          ))}
        </div>

        <div className="rb-footer2-divider" aria-hidden="true" />

        <div className="rb-footer2-bottom mono">
          <span>© 2026 Ahmad Duwi Setianto · Pekalongan, Jawa Tengah</span>
          <span>•</span>
          <a
            href="#/"
            className="rb-footer2-top-btn"
            aria-label="Kembali ke bagian atas halaman"
            onClick={(e) => {
              if (typeof onSmoothAnchor === "function") {
                onSmoothAnchor(e, "#/", 1.05);
              }
            }}
          >
            <span>Kembali ke Atas</span>
            <span className="ms" style={{ fontSize: 15 }} aria-hidden="true">
              arrow_upward
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}