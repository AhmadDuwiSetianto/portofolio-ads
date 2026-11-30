import { useEffect, useState } from "react";
import api from "../api";

export default function CertificateDetail({ id }) {
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    api
      .get(`/certificates/${id}`)
      .then((res) => setCert(res.data.data))
      .catch(() => setCert(null))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <section className="s" style={{ minHeight: "100svh", borderTop: "none" }}>
      <div className="w" style={{ maxWidth: 840 }}>
        <div style={{ marginBottom: 28 }}>
          <a href="#/" className="btn sm">
            <span className="ms" style={{ fontSize: 16 }}>arrow_back</span>
            Kembali ke Portofolio
          </a>
        </div>

        {loading ? (
          <p className="mono mu">Memuat detail sertifikat...</p>
        ) : !cert ? (
          <div className="c">
            <h3>Sertifikat tidak ditemukan.</h3>
          </div>
        ) : (
          <article className="c" style={{ padding: "clamp(24px, 4vw, 40px)" }}>
            <p className="mono" style={{ color: "var(--ac)", marginBottom: 8 }}>
              {cert.issuer} · Diterbitkan {cert.issued_date}
            </p>

            <h1 style={{ fontSize: "clamp(26px, 4vw, 42px)", textTransform: "none", marginBottom: 16 }}>
              {cert.title}
            </h1>

            {cert.credential_id && (
              <p className="mono mu" style={{ marginBottom: 20 }}>
                Credential ID: {cert.credential_id}
              </p>
            )}

            {cert.image_url ? (
              <img
                src={cert.image_url}
                alt={cert.title}
                style={{
                  width: "100%",
                  borderRadius: 12,
                  border: "1px solid var(--bd)",
                  marginBottom: 24,
                }}
              />
            ) : (
              <div className="cert-placeholder" style={{ marginBottom: 24 }}>
                <span className="ms" style={{ fontSize: 64 }}>verified</span>
              </div>
            )}

            {cert.description && (
              <div style={{ borderTop: "1px solid var(--bd)", paddingTop: 20, marginBottom: 24 }}>
                <p className="mono mu" style={{ marginBottom: 8 }}>DETAIL KOMPETENSI</p>
                <div style={{ whiteSpace: "pre-line", lineHeight: 1.75 }}>
                  {cert.description}
                </div>
              </div>
            )}

            {cert.credential_url && (
              <a
                href={cert.credential_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn p"
              >
                Verifikasi Kredensial Resmi
                <span className="ms" style={{ fontSize: 16 }}>open_in_new</span>
              </a>
            )}
          </article>
        )}
      </div>
    </section>
  );
}