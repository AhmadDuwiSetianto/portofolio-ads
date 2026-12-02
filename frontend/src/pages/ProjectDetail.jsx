import { useEffect, useMemo, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SectionAmbient from "../components/SectionAmbient";
import SmokeCursor from "../components/SmokeCursor";
import { extractMediaUrl } from "../utils/media";
import "../electric-cloud-theme.css";

export default function ProjectDetail({ id, currentRoute }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 860);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    window.scrollTo({ top: 0, behavior: "instant" });
    setLoading(true);

    let active = true;
    api
      .get(`/projects/${id}`)
      .then((res) => {
        if (!active) return;
        const data = res.data?.data ?? res.data ?? null;
        setProject(data);
        if (data?.title) {
          document.title = `${data.title} — Ahmad Duwi Setianto`;
        }
      })
      .catch(() => {
        if (!active) return;
        setProject(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 860);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const imageUrl = useMemo(
    () => (project ? extractMediaUrl(project) : ""),
    [project],
  );

  const tags = useMemo(() => {
    if (!project?.tags) return [];
    if (Array.isArray(project.tags)) return project.tags;
    return String(project.tags)
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }, [project]);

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

        .project-detail-card {
          border-radius: 20px;
          background: rgba(13, 17, 23, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 28px;
          max-width: 100%;
          box-sizing: border-box;
        }
        @media (min-width: 861px) {
          .project-detail-card {
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            padding: 32px;
          }
        }
        .project-detail-media-box {
          width: 100%;
          max-width: 100%;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.09);
          background: rgba(9, 13, 19, 0.95);
          margin: 0 0 24px;
        }
        .project-detail-media-box img {
          display: block;
          width: 100%;
          max-width: 100%;
          height: auto;
          max-height: 460px;
          object-fit: cover;
        }
        .project-detail-title {
          font-size: clamp(22px, 3.2vw, 34px);
          line-height: 1.22;
          margin: 12px 0 0;
          word-break: break-word;
        }
        .project-detail-summary {
          font-size: 15px;
          line-height: 1.68;
          margin: 10px 0 22px;
          word-break: break-word;
        }
        .project-detail-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 24px;
        }
        @media (max-width: 640px) {
          .project-detail-card {
            padding: 18px 16px;
            border-radius: 16px;
          }
          .project-detail-media-box {
            border-radius: 12px;
            margin-bottom: 18px;
          }
          .project-detail-media-box img {
            max-height: 260px;
          }
          .project-detail-summary {
            font-size: 14px;
            margin-bottom: 18px;
          }
          .project-detail-actions {
            flex-direction: column;
            align-items: stretch;
          }
          .project-detail-actions .btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

      {!isMobile && <SmokeCursor />}
      <Navbar currentRoute={currentRoute} activeSection="#projects" />

      <main className="story-flow">
        <section
          className="s subpage-shell section-ambient-wrap"
          aria-label="Detail Proyek"
        >
          <SectionAmbient />

          <div
            className="w"
            style={{ maxWidth: 880, position: "relative", zIndex: 1 }}
          >
            <div className="subpage-topbar" style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a href="#/projects" className="btn sm">
                  <span
                    className="ms"
                    style={{ fontSize: 16 }}
                    aria-hidden="true"
                  >
                    arrow_back
                  </span>
                  <span>Semua Proyek</span>
                </a>
                <a href="#/" className="btn sm">
                  <span>Beranda</span>
                </a>
              </div>
            </div>

            {loading ? (
              <p className="mono mu" style={{ textAlign: "center" }}>
                Memuat detail proyek...
              </p>
            ) : !project ? (
              <div
                className="project-detail-card"
                style={{ textAlign: "center" }}
              >
                <span className="sec-kicker-pill">Portofolio</span>
                <h2 style={{ marginTop: 12 }}>
                  Proyek <span className="h2-lime">Tidak Ditemukan</span>
                </h2>
                <p className="mu" style={{ margin: "10px 0 20px" }}>
                  Data proyek yang dicari tidak tersedia atau sudah dihapus.
                </p>
                <a className="btn sm p" href="#/projects">
                  <span>Kembali ke Semua Proyek</span>
                </a>
              </div>
            ) : (
              <article className="project-detail-card">
                <div>
                  <span className="sec-kicker-pill">
                    {project.category || "Proyek & Karya"}
                  </span>
                  <h1 className="project-detail-title">{project.title}</h1>
                  {project.summary && (
                    <p className="mu project-detail-summary">
                      {project.summary}
                    </p>
                  )}
                </div>

                {imageUrl ? (
                  <div className="project-detail-media-box">
                    <img
                      src={imageUrl}
                      alt={project.title}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </div>
                ) : (
                  <div
                    className="project-pro-fallback project-detail-media-box"
                    style={{ height: 240 }}
                  >
                    <span
                      className="ms"
                      style={{ fontSize: 56, color: "var(--lime)" }}
                      aria-hidden="true"
                    >
                      {project.icon || "deployed_code"}
                    </span>
                  </div>
                )}

                {(project.live_url || project.repo_url) && (
                  <div className="project-detail-actions">
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn p"
                      >
                        <span>Live Demo</span>
                        <span
                          className="ms"
                          style={{ fontSize: 16 }}
                          aria-hidden="true"
                        >
                          open_in_new
                        </span>
                      </a>
                    )}
                    {project.repo_url && (
                      <a
                        href={project.repo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn"
                      >
                        <span>Source Code</span>
                        <span
                          className="ms"
                          style={{ fontSize: 16 }}
                          aria-hidden="true"
                        >
                          code
                        </span>
                      </a>
                    )}
                  </div>
                )}

                {project.description && (
                  <div className="detail-section-block">
                    <p
                      className="mono"
                      style={{ color: "var(--lime)", marginBottom: 10 }}
                    >
                      RINGKASAN &amp; IMPLEMENTASI
                    </p>
                    <div
                      className="detail-prose"
                      style={{ wordBreak: "break-word" }}
                    >
                      {project.description}
                    </div>
                  </div>
                )}

                {tags.length > 0 && (
                  <div className="detail-section-block">
                    <p
                      className="mono"
                      style={{ color: "var(--lime)", marginBottom: 10 }}
                    >
                      TEKNOLOGI
                    </p>
                    <div className="project-pro-tags">
                      {tags.map((t) => (
                        <span className="project-pro-tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            )}
          </div>
        </section>
      </main>

      <footer className="mono footer-isolated">
        <span>© 2026 Ahmad Duwi Setianto · Pekalongan</span>
        <a href="#/admin">Panel Admin</a>
        <a href="#/projects">Semua Proyek</a>
      </footer>
    </>
  );
}