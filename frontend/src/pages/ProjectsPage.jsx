import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SmokeCursor from "../components/SmokeCursor";

export default function ProjectsPage({ currentRoute }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    api
      .get("/projects")
      .then((res) => setProjects(res.data.data || []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SmokeCursor />
      <Navbar currentRoute={currentRoute} />

      <section
        className="s"
        style={{ minHeight: "100svh", paddingTop: 110, borderTop: "none" }}
      >
        <div className="w">
          <div className="sh">
            <div>
              <p className="mono mu" style={{ marginBottom: 6 }}>
                PORTFOLIO ARCHIVE
              </p>
              <h2>All Projects</h2>
            </div>
            <a href="#/" className="btn sm">
              <span className="ms" style={{ fontSize: 16 }}>
                arrow_back
              </span>
              Kembali ke Home
            </a>
          </div>

          {loading ? (
            <p className="mono mu">Memuat daftar project...</p>
          ) : projects.length === 0 ? (
            <div className="c">
              <p className="mu" style={{ margin: 0 }}>
                Belum ada project yang ditambahkan. Silakan tambahkan melalui{" "}
                <a href="#/admin" style={{ color: "var(--ac)" }}>
                  Admin Panel
                </a>
                .
              </p>
            </div>
          ) : (
            projects.map((p, i) => (
              <div className="c pj" key={p.id}>
                <a
                  href={`#/projects/${p.id}`}
                  className={`pv ${i % 2 ? "rev" : ""}`}
                >
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.title}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <span className="ms">{p.icon}</span>
                  )}
                </a>
                <div>
                  <p className="mono mu">Project {i + 1}</p>
                  <h3
                    style={{
                      fontSize: "clamp(22px,2.4vw,30px)",
                      margin: "6px 0 12px",
                    }}
                  >
                    <a href={`#/projects/${p.id}`}>{p.title}</a>
                  </h3>
                  <p className="mu" style={{ fontSize: 14.5 }}>
                    {p.summary}
                  </p>
                  <div style={{ marginBottom: 16 }}>
                    {(p.tags || []).map((t) => (
                      <span className="tag mono" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <a className="btn sm p" href={`#/projects/${p.id}`}>
                      Lihat detail
                      <span className="ms" style={{ fontSize: 15 }}>
                        arrow_forward
                      </span>
                    </a>
                    {p.live_url && (
                      <a
                        className="btn sm"
                        href={p.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live Demo
                        <span className="ms" style={{ fontSize: 15 }}>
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
                        Source Code
                        <span className="ms" style={{ fontSize: 15 }}>
                          code
                        </span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <footer className="mono">
        <span>© 2026 Ahmad Duwi Setianto</span>
        <a href="#/admin">Admin Panel</a>
        <a href="#/">Home</a>
      </footer>
    </>
  );
}
