import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SmokeCursor from "../components/SmokeCursor";
import "../electric-cloud-theme.css";

export default function ProjectDetail({ id, currentRoute }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setLoading(true);
    api
      .get(`/projects/${id}`)
      .then((res) => {
        const data = res.data?.data ?? res.data ?? null;
        setProject(data);
        if (data?.title) {
          document.title = `${data.title} — Ahmad Duwi Setianto`;
        }
      })
      .catch(() => setProject(null))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      <SmokeCursor />
      <Navbar currentRoute={currentRoute} />

      <main className="story-flow">
        <section className="s subpage-shell" aria-label="Detail Proyek">
          <div className="w" style={{ maxWidth: 880 }}>
            <div className="subpage-topbar">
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
              <div style={{ textAlign: "center" }}>
                <span className="sec-kicker-pill">Portofolio</span>
                <h2>
                  Proyek <span className="h2-lime">Tidak Ditemukan</span>
                </h2>
              </div>
            ) : (
              <div>
                <div style={{ marginBottom: 14 }}>
                  <span className="sec-kicker-pill">
                    {project.category || "Proyek & Karya"}
                  </span>
                  <h1 className="detail-title">{project.title}</h1>
                  {project.summary && (
                    <p
                      className="mu"
                      style={{
                        fontSize: 16,
                        lineHeight: 1.7,
                        marginBottom: 22,
                      }}
                    >
                      {project.summary}
                    </p>
                  )}
                </div>

                {project.image_url ? (
                  <img
                    src={project.image_url}
                    alt={project.title}
                    className="detail-media-frame"
                  />
                ) : (
                  <div
                    className="project-pro-fallback"
                    style={{
                      height: 260,
                      borderRadius: 16,
                      border: "1px solid rgba(255,255,255,0.1)",
                      marginBottom: 24,
                    }}
                  >
                    <span
                      className="ms"
                      style={{ fontSize: 64, color: "var(--lime)" }}
                      aria-hidden="true"
                    >
                      {project.icon || "deployed_code"}
                    </span>
                  </div>
                )}

                {(project.live_url || project.repo_url) && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 10,
                      marginBottom: 24,
                    }}
                  >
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
                    <div className="detail-prose">{project.description}</div>
                  </div>
                )}

                {Array.isArray(project.tags) && project.tags.length > 0 && (
                  <div className="detail-section-block">
                    <p
                      className="mono"
                      style={{ color: "var(--lime)", marginBottom: 10 }}
                    >
                      TEKNOLOGI
                    </p>
                    <div className="project-pro-tags">
                      {project.tags.map((t) => (
                        <span className="project-pro-tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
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