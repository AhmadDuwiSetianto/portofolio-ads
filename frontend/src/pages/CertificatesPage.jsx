import { useEffect, useMemo, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SectionAmbient from "../components/SectionAmbient";
import SmokeCursor from "../components/SmokeCursor";
import { extractMediaUrl } from "../utils/media";
import "../electric-cloud-theme.css";

export default function CertificatesPage({ currentRoute }) {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 860);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title =
      "Sertifikasi & Pengembangan Kompetensi — Ahmad Duwi Setianto";

    let active = true;
    api
      .get("/certificates")
      .then((res) => {
        if (!active) return;
        setCertificates(res.data?.data || res.data || []);
      })
      .catch(() => {
        if (!active) return;
        setCertificates([]);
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

  const certCards = useMemo(
    () =>
      certificates.map((cert, idx) => ({
        id: cert.id ?? idx,
        title: cert.title || "Sertifikat Kompetensi",
        issuer: cert.issuer || "Sertifikasi",
        issued_date: cert.issued_date || "",
        credential_id: cert.credential_id || "",
        credential_url: cert.credential_url || "",
        image: extractMediaUrl(cert),
      })),
    [certificates],
  );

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

        .project-pro-bar {
          display: none !important;
        }
        .cert-page-card {
          border-radius: 18px !important;
          background: rgba(13, 17, 23, 0.88) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          max-width: 100%;
          box-sizing: border-box;
          transition: transform 0.25s ease, border-color 0.25s ease !important;
        }
        @media (min-width: 861px) {
          .cert-page-card {
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
          }
        }
        .cert-page-card:hover {
          transform: translateY(-3px) !important;
          border-color: rgba(198, 248, 6, 0.35) !important;
        }
        .cert-page-card .project-pro-media {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 10;
          overflow: hidden;
          background: rgba(9, 13, 19, 0.95);
        }
        .cert-page-card .project-pro-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .cert-page-link {
          display: flex !important;
          flex-direction: column !important;
          flex: 1 1 auto !important;
          text-decoration: none !important;
          color: inherit !important;
          min-width: 0;
        }
        .cert-page-body {
          padding: 18px 20px 16px !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          flex: 1 1 auto !important;
          gap: 14px !important;
          min-width: 0;
        }
        .cert-page-body h3,
        .cert-page-body p {
          word-break: break-word;
        }
        .cert-page-footer {
          border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
          padding-top: 12px !important;
        }
        .cert-page-actions {
          padding: 0 20px 18px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 10px !important;
          flex-wrap: wrap !important;
        }

        @media (max-width: 860px) {
          .certs-page-grid {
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
          .certs-page-grid .cert-page-card {
            flex: 0 0 82% !important;
            min-width: 82% !important;
            max-width: 82% !important;
            scroll-snap-align: start !important;
          }
        }
        @media (max-width: 480px) {
          .certs-page-grid .cert-page-card {
            flex: 0 0 86% !important;
            min-width: 86% !important;
            max-width: 86% !important;
          }
          .cert-page-body {
            padding: 15px 16px 14px !important;
          }
          .cert-page-actions {
            padding: 0 16px 16px !important;
          }
          .cert-page-actions .btn {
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
          aria-label="Daftar Sertifikasi"
        >
          <SectionAmbient />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="subpage-topbar" style={{ marginBottom: 18 }}>
              <a
                className="btn sm"
                href="#/certificates"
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
              <span className="sec-kicker-pill">Sertifikasi</span>
              <h2>
                Sertifikasi dan{" "}
                <span className="h2-lime">Pengembangan Kompetensi</span>
              </h2>
              <p className="mu">
                Kumpulan sertifikat pelatihan dan uji kompetensi yang menjadi
                bagian dari perjalanan pendidikan serta pengembangan kemampuan
                profesional saya.
              </p>
            </div>

            {loading ? (
              <p className="mono mu" style={{ textAlign: "center" }}>
                Memuat daftar sertifikat...
              </p>
            ) : certCards.length === 0 ? (
              <p className="mu" style={{ textAlign: "center" }}>
                Belum ada sertifikat yang ditambahkan. Silakan tambahkan melalui{" "}
                <a href="#/admin" style={{ color: "var(--lime)" }}>
                  Panel Admin
                </a>
                .
              </p>
            ) : (
              <div className="projects-bento-grid certs-page-grid">
                {certCards.map((cert) => (
                  <article className="cert-page-card" key={cert.id}>
                    <a
                      href={`#/certificates/${cert.id}`}
                      className="cert-page-link"
                    >
                      <div className="project-pro-media">
                        <span className="project-corner-badge">
                          {cert.issuer}
                        </span>

                        {cert.image ? (
                          <img
                            src={cert.image}
                            alt={cert.title}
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
                              verified
                            </span>
                            <span
                              className="mono"
                              style={{ fontSize: 11.5, color: "#cbd5e1" }}
                            >
                              SERTIFIKAT KOMPETENSI
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="cert-page-body">
                        <div>
                          {cert.issued_date && (
                            <p
                              className="mono"
                              style={{
                                color: "var(--lime)",
                                fontSize: 12,
                                margin: "0 0 6px",
                              }}
                            >
                              {cert.issued_date}
                            </p>
                          )}
                          <h3 className="project-pro-title">{cert.title}</h3>
                          {cert.credential_id && (
                            <p
                              className="mono mu"
                              style={{ fontSize: 12, margin: "8px 0 0" }}
                            >
                              ID: {cert.credential_id}
                            </p>
                          )}
                        </div>

                        <div className="cert-page-footer">
                          <div className="project-pro-status-row">
                            <span className="mu">Lihat Detail</span>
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

                    {cert.credential_url && (
                      <div className="cert-page-actions">
                        <a
                          className="btn sm"
                          href={cert.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>Verifikasi</span>
                          <span
                            className="ms"
                            style={{ fontSize: 15 }}
                            aria-hidden="true"
                          >
                            open_in_new
                          </span>
                        </a>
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