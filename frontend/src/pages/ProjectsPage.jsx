import { useEffect, useMemo, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SectionAmbient from "../components/SectionAmbient";
import SmokeCursor from "../components/SmokeCursor";
import { extractMediaUrl } from "../utils/media";
import "../electric-cloud-theme.css";

export default function ProjectsPage({ currentRoute }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 860);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "Proyek dan Karya — Ahmad Duwi Setianto";

    let active = true;
    api
      .get("/projects")
      .then((res) => {
        if (!active) return;
        setProjects(res.data?.data || res.data || []);
      })
      .catch(() => {
        if (!active) return;
        setProjects([]);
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

  const projectCards = useMemo(
    () =>
      projects.map((p, idx) => {
        const tags = Array.isArray(p.tags)
          ? p.tags
          : typeof p.tags === "string"
            ? p.tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
            : [];
        const normalizedTags =
          tags.length > 0 ? tags : ["Laravel", "MySQL", "Aplikasi Web"];

        return {
          id: p.id ?? idx,
          title: p.title || "Proyek Sistem Web",
          category: p.category || "Aplikasi Web",
          icon: p.icon || "deployed_code",
          summary:
            p.summary ||
            p.description ||
            "Aplikasi berbasis web untuk mendukung pencatatan, pengelolaan data, dan kebutuhan operasional.",
          primaryTech: normalizedTags[0] || "Laravel",
          tags: normalizedTags,
          live_url: p.live_url || "",
          repo_url: p.repo_url || "",
          image: extractMediaUrl(p),
        };
      }),
    [projects],
  );

  return (
    <>
      <style>{`
        .subpage-shell,
        .story-flow,
        .footer-isolated {
          border-top: none !important;
          border-bottom: none !important;
          box-shadow: none !important;
          background: transparent !important;
        }
        .section-ambient-wrap {
          position: relative;
          overflow: visible !important;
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

        .project-pro-bar {
          display: none !important;
        }
        .project-page-card {
          border-radius: 18px !important;
          background: rgba(13, 17, 23, 0.84) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          transition: transform 0.25s ease, border-color 0.25s ease !important;
        }
        @media (min-width: 861px) {
          .project-page-card {
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
          }
        }
        .project-page-card:hover {
          transform: translateY(-3px) !important;
          border-color: rgba(198, 248, 6, 0.35) !important;
        }
        .project-page-link {
          display: flex !important;
          flex-direction: column !important;
          flex: 1 1 auto !important;
          text-decoration: none !important;
          color: inherit !important;
        }
        .project-page-body {
          padding: 18px 20px 16px !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          flex: 1 1 auto !important;
          gap: 16px !important;
        }
        .project-page-footer {
          border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
          padding-top: 12px !important;
        }
        .project-page-actions {
          padding: 0 20px 18px !important;
          display: flex !important;
          gap: 8px !important;
          flex-wrap: wrap !important;
        }

        @media (max-width: 860px) {
          .projects-page-grid {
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
            scrollbar-width: thin !important;
            scrollbar-color: rgba(132, 204, 22, 0.45) rgba(255, 255, 255, 0.05) !important;
          }
          .projects-page-grid .project-page-card {
            flex: 0 0 82% !important;
            min-width: 82% !important;
            max-width: 82% !important;
            scroll-snap-align: start !important;
          }
        }
        @media (max-width: 480px) {
          .projects-page-grid .project-page-card {
            flex: 0 0 86% !important;
            min-width: 86% !important;
            max-width: 86% !important;
          }
        }
      `}</style>

      {!isMobile && <SmokeCursor />}
      <Navbar currentRoute={currentRoute} activeSection="#projects" />

      <main className="story-flow">
        <section
          className="s subpage-shell section-ambient-wrap"
          aria-label="Daftar Proyek"
        >
          <SectionAmbient />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="subpage-topbar">
              <a
                className="btn sm"
                href="#/projects"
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
              <span className="sec-kicker-pill">Portofolio</span>
              <h2>
                Proyek dan <span className="h2-lime">Karya</span>
              </h2>
              <p className="mu">
                Beberapa proyek yang pernah saya kerjakan sebagai bentuk
                penerapan pengetahuan dan keterampilan dalam bidang teknologi
                informasi, pengembangan sistem, serta pemecahan kebutuhan
                operasional.
              </p>
            </div>

            {loading ? (
              <p className="mono mu" style={{ textAlign: "center" }}>
                Memuat daftar proyek...
              </p>
            ) : projectCards.length === 0 ? (
              <p className="mu" style={{ textAlign: "center" }}>
                Belum ada proyek yang ditambahkan. Silakan tambahkan melalui{" "}
                <a href="#/admin" style={{ color: "var(--lime)" }}>
                  Panel Admin
                </a>
                .
              </p>
            ) : (
              <div className="projects-bento-grid projects-page-grid">
                {projectCards.map((p) => (
                  <article className="project-page-card" key={p.id}>
                    <a
                      href={`#/projects/${p.id}`}
                      className="project-page-link"
                    >
                      <div className="project-pro-media">
                        <span className="project-corner-badge">
                          {p.category}
                        </span>

                        {p.image ? (
                          <img
                            src={p.image}
                            alt={p.title}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="project-pro-fallback">
                            <span
                              className="ms"
                              style={{
                                fontSize: 34,
                                color: "var(--lime)",
                                marginBottom: 8,
                              }}
                              aria-hidden="true"
                            >
                              {p.icon}
                            </span>
                            <span
                              className="mono"
                              style={{ fontSize: 11.5, color: "#cbd5e1" }}
                            >
                              PRATINJAU PROYEK
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="project-page-body">
                        <div>
                          <div
                            className="project-pro-meta-row"
                            style={{ marginBottom: 12 }}
                          >
                            <span className="project-pro-stack-label">
                              <span
                                className="project-pro-stack-icon"
                                aria-hidden="true"
                              >
                                <span className="ms" style={{ fontSize: 14 }}>
                                  terminal
                                </span>
                              </span>
                              <span
                                style={{
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {p.primaryTech}
                              </span>
                            </span>
                            <span className="project-pro-pill">PORTOFOLIO</span>
                          </div>

                          <h3 className="project-pro-title">{p.title}</h3>
                          <p className="project-pro-desc">{p.summary}</p>
                          {p.tags.length > 0 && (
                            <div className="project-pro-tags">
                              {p.tags.slice(0, 3).map((t) => (
                                <span className="project-pro-tag" key={t}>
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="project-page-footer">
                          <div className="project-pro-status-row">
                            <span className="mu">Lihat Detail Proyek</span>
                            <span
                              style={{
                                color: "var(--lime)",
                                fontWeight: 500,
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                              }}
                            >
                              Buka
                              <span
                                className="ms"
                                style={{ fontSize: 15 }}
                                aria-hidden="true"
                              >
                                arrow_outward
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </a>

                    {(p.live_url || p.repo_url) && (
                      <div className="project-page-actions">
                        {p.live_url && (
                          <a
                            className="btn sm p"
                            href={p.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>Live Demo</span>
                            <span
                              className="ms"
                              style={{ fontSize: 15 }}
                              aria-hidden="true"
                            >
                              open_in_new
                            </span>
                          </a>
                        )}
                        {p.repo_url && (
                          <a
                            className="btn sm"
                            href={p.repo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>Source Code</span>
                            <span
                              className="ms"
                              style={{ fontSize: 15 }}
                              aria-hidden="true"
                            >
                              code
                            </span>
                          </a>
                        )}
                      </div>
                    )}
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