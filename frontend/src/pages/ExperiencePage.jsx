import { useEffect, useMemo, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SectionAmbient from "../components/SectionAmbient";
import SmokeCursor from "../components/SmokeCursor";
import { EXPERIENCE } from "../data/portfolioData";
import "../electric-cloud-theme.css";

const normalizeExperienceList = (rawList) => {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return EXPERIENCE;
  }
  return rawList.map((item, idx) => ({
    id: item.id ?? idx,
    period: item.period || item.year || item.duration || "Periode",
    role: item.role || item.title || item.position || "Pengalaman & Pendidikan",
    place:
      item.place || item.institution || item.company || item.location || "",
    desc: item.desc || item.description || item.summary || "",
  }));
};

export default function ExperiencePage({ currentRoute }) {
  const [items, setItems] = useState(EXPERIENCE);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 860);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "Pendidikan dan Pengalaman — Ahmad Duwi Setianto";

    let active = true;
    api
      .get("/experiences")
      .then((res) => {
        if (!active) return;
        const rows = res.data?.data ?? res.data ?? [];
        setItems(normalizeExperienceList(rows));
      })
      .catch(() => {
        if (!active) return;
        setItems(EXPERIENCE);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 860);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const experienceList = useMemo(() => normalizeExperienceList(items), [items]);

  return (
    <>
      <style>{`
        html,
        body,
        #root {
          max-width: 100%;
          overflow-x: hidden;
        }
        .story-flow,
        .footer-isolated {
          border-top: none !important;
          border-bottom: none !important;
          box-shadow: none !important;
          background: transparent !important;
        }
        .subpage-shell.section-ambient-wrap {
          position: relative;
          overflow-x: clip !important;
          overflow-y: visible !important;
          padding-top: 96px !important;
          padding-bottom: 64px !important;
        }
        @media (max-width: 860px) {
          .subpage-shell.section-ambient-wrap {
            padding-top: 84px !important;
            padding-bottom: 48px !important;
          }
        }
        .section-ambient-orb {
          position: absolute;
          top: 50%;
          pointer-events: none;
          border-radius: 9999px;
          filter: blur(96px);
          z-index: 0;
        }
        .section-ambient-orb-left {
          width: 400px;
          height: 400px;
          left: 16%;
          transform: translate3d(-50%, -50%, 0);
          background: radial-gradient(
            circle,
            rgba(132, 204, 22, 0.2) 0%,
            rgba(198, 248, 6, 0.08) 45%,
            transparent 74%
          );
        }
        .section-ambient-orb-right {
          width: 400px;
          height: 400px;
          right: 12%;
          transform: translate3d(50%, -50%, 0);
          background: radial-gradient(
            circle,
            rgba(132, 204, 22, 0.16) 0%,
            rgba(16, 185, 129, 0.08) 46%,
            transparent 75%
          );
        }
        .section-ambient-sheen {
          position: absolute;
          top: -120px;
          bottom: -120px;
          left: 0;
          right: 0;
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(
            ellipse 78% 58% at 50% 50%,
            rgba(132, 204, 22, 0.055) 0%,
            rgba(16, 185, 129, 0.02) 48%,
            transparent 82%
          );
        }
        @media (max-width: 860px) {
          .section-ambient-orb {
            filter: blur(52px);
          }
          .section-ambient-orb-left {
            width: 240px;
            height: 240px;
            left: 50%;
            transform: translate3d(-50%, -50%, 0);
          }
          .section-ambient-orb-right {
            width: 240px;
            height: 240px;
            right: 50%;
            transform: translate3d(50%, -50%, 0);
          }
        }
        .exp-pro-bar,
        .exp-pro-footer {
          display: none !important;
        }
        .exp-page-card {
          border-radius: 18px !important;
          background: rgba(13, 17, 23, 0.88) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          padding: 22px !important;
          max-width: 100%;
          box-sizing: border-box;
          transition: transform 0.25s ease, border-color 0.25s ease !important;
        }
        @media (min-width: 861px) {
          .exp-page-card {
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
          }
        }
        .exp-page-card:hover {
          transform: translateY(-3px) !important;
          border-color: rgba(198, 248, 6, 0.35) !important;
        }
        .exp-page-card h3,
        .exp-page-card p {
          word-break: break-word;
        }
        @media (max-width: 860px) {
          .exp-page-grid {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: stretch !important;
            gap: 14px !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            scroll-snap-type: x mandatory !important;
            -webkit-overflow-scrolling: touch !important;
            padding-bottom: 12px !important;
          }
          .exp-page-grid .exp-page-card {
            flex: 0 0 82% !important;
            min-width: 82% !important;
            max-width: 82% !important;
            scroll-snap-align: start !important;
          }
        }
        @media (max-width: 480px) {
          .exp-page-grid .exp-page-card {
            flex: 0 0 86% !important;
            min-width: 86% !important;
            max-width: 86% !important;
            padding: 18px 16px !important;
          }
        }
      `}</style>

      {!isMobile && <SmokeCursor />}
      <Navbar currentRoute={currentRoute} activeSection="#experience" />

      <main className="story-flow">
        <section
          className="s subpage-shell section-ambient-wrap"
          aria-label="Pendidikan dan Pengalaman"
        >
          <SectionAmbient />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="subpage-topbar" style={{ marginBottom: 18 }}>
              <a
                className="btn sm"
                href="#/experience"
                onClick={(e) => {
                  e.preventDefault();
                  window.location.hash = "#/";
                }}
                aria-label="Kembali ke beranda"
              >
                <span
                  className="ms"
                  style={{ fontSize: 16 }}
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span>Kembali ke Beranda</span>
              </a>
            </div>

            <div className="sec-header-center">
              <span className="sec-kicker-pill">Riwayat</span>
              <h2>
                Pendidikan dan <span className="h2-lime">Pengalaman</span>
              </h2>
              <p className="mu">
                Perjalanan pendidikan dan pengalaman yang membentuk kemampuan
                serta pemahaman saya dalam bidang teknologi informasi dan
                pekerjaan profesional.
              </p>
            </div>

            {loading ? (
              <p className="mono mu" style={{ textAlign: "center" }}>
                Memuat data pendidikan dan pengalaman...
              </p>
            ) : (
              <div className="exp-cards-grid exp-page-grid">
                {experienceList.map((item, idx) => (
                  <article className="exp-page-card" key={item.id ?? idx}>
                    <div>
                      <div className="exp-pro-top">
                        <span className="exp-pro-period mono">
                          {item.period}
                        </span>
                        <span
                          className="ms"
                          style={{ fontSize: 18, color: "var(--lime)" }}
                          aria-hidden="true"
                        >
                          verified
                        </span>
                      </div>

                      {item.place && (
                        <p className="exp-pro-place mono">{item.place}</p>
                      )}
                      <h3 className="exp-pro-role">{item.role}</h3>
                      {item.desc && <p className="exp-pro-desc">{item.desc}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="mono footer-isolated">
        <span>© 2026 Ahmad Duwi Setianto · Pekalongan</span>
        <a href="#/admin">Panel Admin</a>
        <a href="#/">Beranda</a>
      </footer>
    </>
  );
}
