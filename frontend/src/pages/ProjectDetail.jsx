import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SmokeCursor from "../components/SmokeCursor";

export default function ProjectDetail({ id, currentRoute }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    api
      .get(`/projects/${id}`)
      .then((res) => setProject(res.data.data))
      .catch(() => setProject(null))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      <SmokeCursor />
      <Navbar currentRoute={currentRoute} />

      <section className="s" style={{ minHeight: "100svh", paddingTop: 110, borderTop: "none" }}>
        <div className="w" style={{ maxWidth: 880 }}>
          <div style={{ display: "flex", gap: 10, marginBottom: 28, flexWrap: "wrap" }}>
            <a href="#/projects" className="btn sm">
              <span className="ms" style={{ fontSize: 16 }}>arrow_back</span>
              Semua Project
            </a>
            <a href="#/" className="btn sm">
              Home
            </a>
          </div>

          {loading ? (
            <p className="mono mu">Memuat detail project...</p>
          ) : !project ? (
            <div className="c">
              <h3>Project tidak ditemukan.</h3>
            </div>
          ) : (
            <article className="c" style={{ padding: "clamp(24px, 4vw, 40px)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <span className="ms" style={{ color: "var(--ac)" }}>{project.icon}</span>
                <span className="mono mu">PROJECT CASE STUDY</span>
              </div>

              <h1 style={{ fontSize: "clamp(28px, 4.2vw, 46px)", textTransform: "none", marginBottom: 16 }}>
                {project.title}
              </h1>

              <p className="mu" style={{ fontSize: 16.5, marginBottom: 24 }}>
                {project.summary}
              </p>

              {project.image_url ? (
                <img
                  src={project.image_url}
                  alt={project.title}
                  style={{
                    width: "100%",
                    maxHeight: 460,
                    objectFit: "cover",
                    borderRadius: 12,
                    border: "1px solid var(--bd)",
                    marginBottom: 28,
                  }}
                />
              ) : (
                <div className="pv" style={{ marginBottom: 28, maxHeight: 320 }}>
                  <span className="ms" style={{ fontSize: 84 }}>{project.icon}</span>
                </div>
              )}

              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 28 }}>
                {project.live_url && (
                  <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn p">
                    Live Demo
                    <span className="ms" style={{ fontSize: 16 }}>open_in_new</span>
                  </a>
                )}
                {project.repo_url && (
                  <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="btn">
                    Source Code
                    <span className="ms" style={{ fontSize: 16 }}>code</span>
                  </a>
                )}
              </div>

              {project.description && (
                <div style={{ borderTop: "1px solid var(--bd)", paddingTop: 24, marginBottom: 24 }}>
                  <p className="mono mu" style={{ marginBottom: 10 }}>OVERVIEW &amp; ARCHITECTURE</p>
                  <div style={{ whiteSpace: "pre-line", lineHeight: 1.75 }}>
                    {project.description}
                  </div>
                </div>
              )}

              {Array.isArray(project.tags) && project.tags.length > 0 && (
                <div style={{ borderTop: "1px solid var(--bd)", paddingTop: 20 }}>
                  <p className="mono mu" style={{ marginBottom: 6 }}>TECH STACK</p>
                  {project.tags.map((t) => (
                    <span className="tag mono" key={t}>{t}</span>
                  ))}
                </div>
              )}
            </article>
          )}
        </div>
      </section>

      <footer className="mono">
        <span>© 2026 Ahmad Duwi Setianto</span>
        <a href="#/admin">Admin Panel</a>
        <a href="#/projects">Semua Project</a>
      </footer>
    </>
  );
}