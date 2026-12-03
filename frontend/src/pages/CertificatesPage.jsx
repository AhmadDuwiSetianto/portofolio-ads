import { useEffect, useMemo, useState } from "react";
import api from "../api";
import Footer2 from "../components/Footer2";
import Navbar from "../components/Navbar";
import SectionAmbient from "../components/SectionAmbient";
import { extractMediaUrl } from "../utils/media";
import "../electric-cloud-theme.css";

export default function CertificatesPage({ currentRoute }) {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("theme", "dark");
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title =
      "Sertifikasi & Pengembangan Kompetensi — Ahmad Duwi Setianto";

    let active = true;
    api
      .get("/certificates")
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res.data?.data?.data)
          ? res.data.data.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : Array.isArray(res.data)
              ? res.data
              : [];
        setCertificates(rows);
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
        .story-flow {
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
          min-height: 100svh;
        }
        @media (max-width: 860px) {
          .subpage-shell.section-ambient-wrap {
            padding-top: 84px !important;
            padding-bottom: 48px !important;
          }
        }

        .certs-clean-grid {
          display: grid !important;
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          gap: 18px !important;
          margin-top: 28px !important;
          align-items: stretch !important;
        }
        @media (max-width: 1024px) {
          .certs-clean-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 640px) {
          .certs-clean-grid {
            grid-template-columns: 1fr !important;
            gap: 14px !important;
          }
        }

        .cert-page-card {
          border-radius: 18px !important;
          background: rgba(13, 17, 23, 0.92) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          max-width: 100%;
          box-sizing: border-box;
          transition: transform 0.22s ease, border-color 0.22s ease !important;
          will-change: transform;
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
        @media (max-width: 480px) {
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

      <Navbar currentRoute={currentRoute} activeSection="#certificates" />

      <main className="story-flow">
        <section
          className="s subpage-shell section-ambient-wrap"
          aria-label="Daftar Sertifikasi"
        >
          <SectionAmbient />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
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
                Belum ada sertifikat yang ditampilkan.
              </p>
            ) : (
              <div className="certs-clean-grid">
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
                            width="640"
                            height="400"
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
    </>
  );
}
