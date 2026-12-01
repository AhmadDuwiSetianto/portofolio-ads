import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SmokeCursor from "../components/SmokeCursor";
import "../electric-cloud-theme.css";

export default function ProjectsPage({ currentRoute }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "Proyek dan Karya — Ahmad Duwi Setianto";
    api
      .get("/projects")
      .then((res) => setProjects(res.data?.data || res.data || []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SmokeCursor />
      <Navbar currentRoute={currentRoute} />

      <main className="story-flow">
        <section className="s subpage-shell" aria-label="Daftar Proyek">
          <div className="w">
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
            ) : projects.length === 0 ? (
              <p className="mu" style={{ textAlign: "center" }}>
                Belum ada proyek yang ditambahkan. Silakan tambahkan melalui{" "}
                <a href="#/admin" style={{ color: "var(--lime)" }}>
                  Panel Admin
                </a>
                .
              </p>
            ) : (
              <div className="projects-bento-grid">
                {projects.map((p) => {
                  const tags = Array.isArray(p.tags) ? p.tags : [];
                  return (
                    <article className="project-pro-card" key={p.id}>
                      <a
                        href={`#/projects/${p.id}`}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          flex: 1,
                          textDecoration: "none",
                          color: "inherit",
                        }}
                      >
                        <div className="project-pro-media">
                          <span className="project-corner-badge">
                            {p.category || "Aplikasi Web"}
                          </span>

                          {p.image_url ? (
                            <img
                              src={p.image_url}
                              alt={p.title}
                              loading="lazy"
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
                                {p.icon || "deployed_code"}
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

                        <div className="project-pro-body">
                          <div>
                            <h3 className="project-pro-title">{p.title}</h3>
                            <p className="project-pro-desc">{p.summary}</p>
                            {tags.length > 0 && (
                              <div className="project-pro-tags">
                                {tags.slice(0, 3).map((t) => (
                                  <span className="project-pro-tag" key={t}>
                                    {t}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="project-pro-footer">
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
                            <div className="project-pro-bar" aria-hidden="true">
                              <span />
                            </div>
                          </div>
                        </div>
                      </a>

                      {(p.live_url || p.repo_url) && (
                        <div
                          style={{
                            padding: "0 20px 18px",
                            display: "flex",
                            gap: 8,
                            flexWrap: "wrap",
                          }}
                        >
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
                  );
                })}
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
