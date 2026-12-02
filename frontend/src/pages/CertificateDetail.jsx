import { useEffect, useMemo, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SectionAmbient from "../components/SectionAmbient";
import SmokeCursor from "../components/SmokeCursor";
import { extractMediaUrl } from "../utils/media";
import "../electric-cloud-theme.css";

export default function CertificateDetail({ id, currentRoute }) {
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 860);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    window.scrollTo({ top: 0, behavior: "instant" });
    setLoading(true);

    let active = true;
    api
      .get(`/certificates/${id}`)
      .then((res) => {
        if (!active) return;
        const data = res.data?.data ?? res.data ?? null;
        setCert(data);
        if (data?.title) {
          document.title = `${data.title} — Ahmad Duwi Setianto`;
        }
      })
      .catch(() => {
        if (!active) return;
        setCert(null);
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

  const imageUrl = useMemo(() => (cert ? extractMediaUrl(cert) : ""), [cert]);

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

        .cert-detail-card {
          border-radius: 20px;
          background: rgba(13, 17, 23, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 28px;
          max-width: 100%;
          box-sizing: border-box;
        }
        @media (min-width: 861px) {
          .cert-detail-card {
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            padding: 32px;
          }
        }
        .cert-detail-media-box {
          width: 100%;
          max-width: 100%;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.09);
          background: rgba(9, 13, 19, 0.95);
          margin: 20px 0 24px;
        }
        .cert-detail-media-box img {
          display: block;
          width: 100%;
          max-width: 100%;
          height: auto;
          max-height: 480px;
          object-fit: contain;
        }
        .cert-detail-title {
          font-size: clamp(22px, 3.2vw, 34px);
          line-height: 1.22;
          margin: 12px 0 0;
          word-break: break-word;
        }
        .cert-detail-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        @media (max-width: 640px) {
          .cert-detail-card {
            padding: 18px 16px;
            border-radius: 16px;
          }
          .cert-detail-media-box {
            border-radius: 12px;
            margin: 16px 0 18px;
          }
          .cert-detail-media-box img {
            max-height: 280px;
          }
          .cert-detail-actions {
            flex-direction: column;
            align-items: stretch;
          }
          .cert-detail-actions .btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

      {!isMobile && <SmokeCursor />}
      <Navbar currentRoute={currentRoute} activeSection="#certificates" />

      <main className="story-flow">
        <section
          className="s subpage-shell section-ambient-wrap"
          aria-label="Detail Sertifikat"
        >
          <SectionAmbient />

          <div
            className="w"
            style={{ maxWidth: 860, position: "relative", zIndex: 1 }}
          >
            <div className="subpage-topbar" style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a className="btn sm" href="#/certificates">
                  <span
                    className="ms"
                    style={{ fontSize: 16 }}
                    aria-hidden="true"
                  >
                    arrow_back
                  </span>
                  <span>Semua Sertifikat</span>
                </a>
                <a className="btn sm" href="#/">
                  <span>Beranda</span>
                </a>
              </div>
            </div>

            {loading ? (
              <p className="mono mu" style={{ textAlign: "center" }}>
                Memuat detail sertifikat...
              </p>
            ) : !cert ? (
              <div className="cert-detail-card" style={{ textAlign: "center" }}>
                <span className="sec-kicker-pill">Sertifikasi</span>
                <h2 style={{ marginTop: 12 }}>
                  Sertifikat <span className="h2-lime">Tidak Ditemukan</span>
                </h2>
                <p className="mu" style={{ margin: "10px 0 20px" }}>
                  Data sertifikat yang dicari tidak tersedia atau sudah dihapus.
                </p>
                <a className="btn sm p" href="#/certificates">
                  <span>Kembali ke Daftar Sertifikat</span>
                </a>
              </div>
            ) : (
              <article className="cert-detail-card">
                <div>
                  <span className="sec-kicker-pill">
                    {cert.issuer || "Sertifikasi"}
                  </span>
                  {cert.issued_date && (
                    <p
                      className="mono"
                      style={{ color: "var(--lime)", margin: "12px 0 6px" }}
                    >
                      Diterbitkan {cert.issued_date}
                    </p>
                  )}
                  <h1 className="cert-detail-title">{cert.title}</h1>
                  {cert.credential_id && (
                    <p
                      className="mono mu"
                      style={{ margin: "8px 0 0", wordBreak: "break-word" }}
                    >
                      ID Kredensial: {cert.credential_id}
                    </p>
                  )}
                </div>

                {imageUrl ? (
                  <div className="cert-detail-media-box">
                    <img
                      src={imageUrl}
                      alt={cert.title}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </div>
                ) : (
                  <div
                    className="project-pro-fallback cert-detail-media-box"
                    style={{ height: 240 }}
                  >
                    <span
                      className="ms"
                      style={{ fontSize: 56, color: "var(--lime)" }}
                      aria-hidden="true"
                    >
                      verified
                    </span>
                  </div>
                )}

                {cert.description && (
                  <div className="detail-section-block">
                    <p
                      className="mono"
                      style={{ color: "var(--lime)", marginBottom: 10 }}
                    >
                      DETAIL KOMPETENSI
                    </p>
                    <div
                      className="detail-prose"
                      style={{ wordBreak: "break-word" }}
                    >
                      {cert.description}
                    </div>
                  </div>
                )}

                {cert.credential_url && (
                  <div className="detail-section-block cert-detail-actions">
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn p"
                    >
                      <span>Verifikasi Kredensial Resmi</span>
                      <span
                        className="ms"
                        style={{ fontSize: 16 }}
                        aria-hidden="true"
                      >
                        open_in_new
                      </span>
                    </a>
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
        <a href="#/">Beranda</a>
      </footer>
    </>
  );
}