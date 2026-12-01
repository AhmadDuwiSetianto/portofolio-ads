import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SmokeCursor from "../components/SmokeCursor";
import "../electric-cloud-theme.css";

export default function CertificatesPage({ currentRoute }) {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title =
      "Sertifikasi & Pengembangan Kompetensi — Ahmad Duwi Setianto";
    api
      .get("/certificates")
      .then((res) => setCertificates(res.data?.data || res.data || []))
      .catch(() => setCertificates([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SmokeCursor />
      <Navbar currentRoute={currentRoute} />

      <main className="story-flow">
        <section className="s subpage-shell" aria-label="Daftar Sertifikasi">
          <div className="w">
            <div className="subpage-topbar"></div>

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
            ) : certificates.length === 0 ? (
              <p className="mu" style={{ textAlign: "center" }}>
                Belum ada sertifikat yang ditambahkan. Silakan tambahkan melalui{" "}
                <a href="#/admin" style={{ color: "var(--lime)" }}>
                  Panel Admin
                </a>
                .
              </p>
            ) : (
              <div className="projects-bento-grid">
                {certificates.map((cert) => (
                  <article className="project-pro-card" key={cert.id}>
                    <a
                      href={`#/certificates/${cert.id}`}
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
                          {cert.issuer || "Sertifikasi"}
                        </span>

                        {cert.image_url ? (
                          <img
                            src={cert.image_url}
                            alt={cert.title}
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

                      <div className="project-pro-body">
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

                        <div className="project-pro-footer">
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
                          <div className="project-pro-bar" aria-hidden="true">
                            <span />
                          </div>
                        </div>
                      </div>
                    </a>

                    {cert.credential_url && (
                      <div style={{ padding: "0 20px 18px" }}>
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
