import { useEffect, useMemo, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import { extractMediaUrl } from "../utils/media";
import "../electric-cloud-theme.css";

const resolveDescription = (item) => {
  if (!item || typeof item !== "object") return "";
  const candidates = [
    item.description,
    item.deskripsi,
    item.desc,
    item.detail,
    item.details,
    item.content,
    item.body,
    item.keterangan,
    item.notes,
  ];
  for (const val of candidates) {
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }
  return "";
};

const resolveSummary = (item) => {
  if (!item || typeof item !== "object") return "";
  const candidates = [
    item.summary,
    item.ringkasan,
    item.short_description,
    item.subtitle,
  ];
  for (const val of candidates) {
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }
  return "";
};

const stripHtmlIfNeeded = (text) => {
  if (!text) return "";
  if (!/<[a-z][\s\S]*>/i.test(text)) return text;
  const doc = new DOMParser().parseFromString(text, "text/html");
  return (doc.body.textContent || "").trim();
};

export default function ProjectDetail({ id, currentRoute }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    window.scrollTo({ top: 0, behavior: "instant" });
    setLoading(true);

    let active = true;

    const loadProject = async () => {
      try {
        const res = await api.get(`/projects/${id}`);
        let data =
          res.data?.data?.project ??
          res.data?.project ??
          res.data?.data ??
          res.data ??
          null;

        if (Array.isArray(data)) {
          data =
            data.find((item) => String(item.id) === String(id)) ||
            data[0] ||
            null;
        }

        // Jika description kosong di endpoint detail, cek dari endpoint list /projects
        if (data && !resolveDescription(data)) {
          try {
            const listRes = await api.get("/projects");
            const list = Array.isArray(listRes.data?.data)
              ? listRes.data.data
              : Array.isArray(listRes.data)
                ? listRes.data
                : [];
            const found = list.find((item) => String(item.id) === String(id));
            if (found) {
              data = {
                ...found,
                ...data,
                ...(!resolveDescription(data)
                  ? { description: resolveDescription(found) }
                  : {}),
              };
            }
          } catch {
            // abaikan jika endpoint list gagal
          }
        }

        if (!active) return;
        setProject(data);
        if (data?.title) {
          document.title = `${data.title} — Ahmad Duwi Setianto`;
        }
      } catch {
        try {
          const listRes = await api.get("/projects");
          const list = Array.isArray(listRes.data?.data)
            ? listRes.data.data
            : Array.isArray(listRes.data)
              ? listRes.data
              : [];
          const found =
            list.find((item) => String(item.id) === String(id)) || null;
          if (!active) return;
          setProject(found);
          if (found?.title) {
            document.title = `${found.title} — Ahmad Duwi Setianto`;
          }
        } catch {
          if (!active) return;
          setProject(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProject();

    return () => {
      active = false;
    };
  }, [id]);

  const imageUrl = useMemo(
    () => (project ? extractMediaUrl(project) : ""),
    [project],
  );

  const summaryText = useMemo(
    () => stripHtmlIfNeeded(resolveSummary(project)),
    [project],
  );

  const descriptionText = useMemo(() => {
    const desc = stripHtmlIfNeeded(resolveDescription(project));
    if (desc) return desc;
    return summaryText;
  }, [project, summaryText]);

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
        .footer-isolated,
        .subpage-shell {
          border-top: none !important;
          border-bottom: none !important;
          box-shadow: none !important;
          background: transparent !important;
        }
        .subpage-shell {
          padding-top: 96px !important;
          padding-bottom: 64px !important;
        }
        @media (max-width: 860px) {
          .subpage-shell {
            padding-top: 84px !important;
            padding-bottom: 48px !important;
          }
        }
        .project-detail-card {
          border-radius: 20px;
          background: #0d1117;
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 28px;
          max-width: 100%;
          box-sizing: border-box;
        }
        @media (min-width: 861px) {
          .project-detail-card {
            padding: 32px;
          }
        }
        .project-detail-media-box {
          width: 100%;
          max-width: 100%;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.09);
          background: #090d13;
          margin: 20px 0 24px;
        }
        .project-detail-media-box img {
          display: block;
          width: 100%;
          max-width: 100%;
          height: auto;
          max-height: 460px;
          object-fit: contain;
        }
        .project-detail-title {
          font-size: clamp(22px, 3.2vw, 34px);
          line-height: 1.22;
          margin: 12px 0 0;
          word-break: break-word;
          color: #f8fafc;
        }
        .project-detail-summary {
          font-size: 15px;
          line-height: 1.68;
          margin: 10px 0 0;
          word-break: break-word;
        }
        .detail-section-block {
          margin-top: 22px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .detail-prose {
          color: #e2e8f0;
          font-size: 15px;
          line-height: 1.75;
          white-space: pre-line;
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
            margin: 16px 0 18px;
          }
          .project-detail-media-box img {
            max-height: 260px;
          }
          .project-detail-summary,
          .detail-prose {
            font-size: 14px;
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

      <Navbar currentRoute={currentRoute} activeSection="#projects" />

      <main className="story-flow">
        <section className="s subpage-shell" aria-label="Detail Proyek">
          <div className="w" style={{ maxWidth: 880 }}>
            <div style={{ marginBottom: 16 }}>
              <a href="#/projects" className="btn sm">
                <span
                  className="ms"
                  style={{ fontSize: 16 }}
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span>Kembali ke Proyek</span>
              </a>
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
              </div>
            ) : (
              <article className="project-detail-card">
                <div>
                  <span className="sec-kicker-pill">
                    {project.category || "Proyek & Karya"}
                  </span>
                  <h1 className="project-detail-title">{project.title}</h1>
                  {summaryText && summaryText !== descriptionText && (
                    <p className="mu project-detail-summary">{summaryText}</p>
                  )}
                </div>

                {imageUrl ? (
                  <div className="project-detail-media-box">
                    <img
                      src={imageUrl}
                      alt={project.title}
                      loading="eager"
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

                <div className="detail-section-block">
                  <p
                    className="mono"
                    style={{ color: "var(--lime)", marginBottom: 10 }}
                  >
                    RINGKASAN &amp; IMPLEMENTASI
                  </p>
                  <div className="detail-prose">
                    {descriptionText ||
                      "Aplikasi berbasis web yang dikembangkan untuk mendukung pencatatan, pengelolaan data, dan kebutuhan operasional."}
                  </div>
                </div>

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
    </>
  );
}
