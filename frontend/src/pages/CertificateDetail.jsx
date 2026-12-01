import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SmokeCursor from "../components/SmokeCursor";
import "../electric-cloud-theme.css";

export default function CertificateDetail({ id, currentRoute }) {
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setLoading(true);
    api
      .get(`/certificates/${id}`)
      .then((res) => {
        const data = res.data?.data ?? res.data ?? null;
        setCert(data);
        if (data?.title) {
          document.title = `${data.title} — Ahmad Duwi Setianto`;
        }
      })
      .catch(() => setCert(null))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      <SmokeCursor />
      <Navbar currentRoute={currentRoute} />

      <main className="story-flow">
        <section className="s subpage-shell" aria-label="Detail Sertifikat">
          <div className="w" style={{ maxWidth: 860 }}>
            <div className="subpage-topbar">
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}></div>
            </div>

            {loading ? (
              <p className="mono mu" style={{ textAlign: "center" }}>
                Memuat detail sertifikat...
              </p>
            ) : !cert ? (
              <div style={{ textAlign: "center" }}>
                <span className="sec-kicker-pill">Sertifikasi</span>
                <h2>
                  Sertifikat <span className="h2-lime">Tidak Ditemukan</span>
                </h2>
              </div>
            ) : (
              <div>
                <div style={{ marginBottom: 14 }}>
                  <span className="sec-kicker-pill">
                    {cert.issuer || "Sertifikasi"}
                  </span>
                  {cert.issued_date && (
                    <p
                      className="mono"
                      style={{ color: "var(--lime)", margin: "0 0 8px" }}
                    >
                      Diterbitkan {cert.issued_date}
                    </p>
                  )}
                  <h1 className="detail-title">{cert.title}</h1>
                  {cert.credential_id && (
                    <p className="mono mu" style={{ marginBottom: 20 }}>
                      ID Kredensial: {cert.credential_id}
                    </p>
                  )}
                </div>

                {cert.image_url ? (
                  <img
                    src={cert.image_url}
                    alt={cert.title}
                    className="detail-media-frame"
                  />
                ) : (
                  <div
                    className="project-pro-fallback"
                    style={{
                      height: 240,
                      borderRadius: 16,
                      border: "1px solid rgba(255,255,255,0.1)",
                      marginBottom: 24,
                    }}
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
                    <div className="detail-prose">{cert.description}</div>
                  </div>
                )}

                {cert.credential_url && (
                  <div className="detail-section-block">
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
