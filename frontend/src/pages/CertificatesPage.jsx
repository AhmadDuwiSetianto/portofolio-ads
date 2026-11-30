import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SmokeCursor from "../components/SmokeCursor";

export default function CertificatesPage({ currentRoute }) {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    api
      .get("/certificates")
      .then((res) => setCertificates(res.data.data || []))
      .catch(() => setCertificates([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SmokeCursor />
      <Navbar currentRoute={currentRoute} />

      <section className="s" style={{ minHeight: "100svh", paddingTop: 110, borderTop: "none" }}>
        <div className="w">
          <div className="sh">
            <div>
              <p className="mono mu" style={{ marginBottom: 6 }}>VERIFIED CREDENTIALS</p>
              <h2>All Certifications</h2>
            </div>
            <a href="#/" className="btn sm">
              <span className="ms" style={{ fontSize: 16 }}>arrow_back</span>
              Kembali ke Home
            </a>
          </div>

          {loading ? (
            <p className="mono mu">Memuat daftar sertifikat...</p>
          ) : certificates.length === 0 ? (
            <div className="c">
              <p className="mu" style={{ margin: 0 }}>
                Belum ada sertifikat yang ditambahkan. Silakan tambahkan melalui <a href="#/admin" style={{ color: "var(--ac)" }}>Admin Panel</a>.
              </p>
            </div>
          ) : (
            <div className="g3">
              {certificates.map((cert) => (
                <div className="c" key={cert.id}>
                  <a href={`#/certificates/${cert.id}`} style={{ display: "block" }}>
                    {cert.image_url ? (
                      <img
                        src={cert.image_url}
                        alt={cert.title}
                        className="cert-img"
                        loading="lazy"
                      />
                    ) : (
                      <div className="cert-placeholder">
                        <span className="ms" style={{ fontSize: 48 }}>verified</span>
                      </div>
                    )}
                    <p className="mono" style={{ color: "var(--ac)" }}>
                      {cert.issuer} · {cert.issued_date}
                    </p>
                    <h4 style={{ fontSize: 19, margin: "6px 0 8px" }}>{cert.title}</h4>
                  </a>

                  {cert.credential_id && (
                    <p className="mono mu" style={{ margin: "0 0 12px" }}>
                      ID: {cert.credential_id}
                    </p>
                  )}

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <a className="btn sm p" href={`#/certificates/${cert.id}`}>
                      Lihat Detail
                      <span className="ms" style={{ fontSize: 15 }}>arrow_forward</span>
                    </a>
                    {cert.credential_url && (
                      <a
                        className="btn sm"
                        href={cert.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Verify
                        <span className="ms" style={{ fontSize: 15 }}>open_in_new</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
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