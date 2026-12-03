import { useEffect, useMemo, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import { extractMediaUrl } from "../utils/media";
import "../electric-cloud-theme.css";

const CERT_CACHE_KEY = "ads_admin_cache_certs_v1";

const readCachedCertById = (id) => {
  try {
    const raw = sessionStorage.getItem(CERT_CACHE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return null;
    return list.find((item) => String(item.id) === String(id)) || null;
  } catch {
    return null;
  }
};

const extractRows = (res) => {
  if (!res) return [];
  if (Array.isArray(res.data?.data?.data)) return res.data.data.data;
  if (Array.isArray(res.data?.data)) return res.data.data;
  if (Array.isArray(res.data)) return res.data;
  return [];
};

const resolveDescription = (item) => {
  if (!item || typeof item !== "object") return "";
  const candidates = [
    item.description,
    item.deskripsi,
    item.desc,
    item.detail,
    item.details,
    item.content,
    item.summary,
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

const stripHtmlIfNeeded = (text) => {
  if (!text) return "";
  if (!/<[a-z][\s\S]*>/i.test(text)) return text;
  const doc = new DOMParser().parseFromString(text, "text/html");
  return (doc.body.textContent || "").trim();
};

export default function CertificateDetail({ id, currentRoute }) {
  const [cert, setCert] = useState(() => readCachedCertById(id));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    window.scrollTo({ top: 0, behavior: "instant" });
    setLoading(true);

    let active = true;
    const cachedItem = readCachedCertById(id);

    const loadCertificate = async () => {
      try {
        const res = await api.get(`/certificates/${id}`);
        let data =
          res.data?.data?.certificate ??
          res.data?.certificate ??
          res.data?.data ??
          res.data ??
          null;

        if (Array.isArray(data)) {
          data =
            data.find((item) => String(item.id) === String(id)) ||
            data[0] ||
            null;
        }

        // Jika deskripsi kosong di endpoint detail, cek dari endpoint list /certificates
        if (data && !resolveDescription(data)) {
          try {
            const listRes = await api.get("/certificates");
            const list = extractRows(listRes);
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

        // Jika masih kosong, gabungkan deskripsi dari cache sesi admin
        if (data && !resolveDescription(data) && cachedItem) {
          const cachedDesc = resolveDescription(cachedItem);
          if (cachedDesc) {
            data = { ...data, description: cachedDesc };
          }
        }

        if (!active) return;
        const finalData = data || cachedItem;
        setCert(finalData);
        if (finalData?.title) {
          document.title = `${finalData.title} — Ahmad Duwi Setianto`;
        }
      } catch {
        try {
          const listRes = await api.get("/certificates");
          const list = extractRows(listRes);
          const found =
            list.find((item) => String(item.id) === String(id)) || null;
          let finalData = found || cachedItem;
          if (finalData && !resolveDescription(finalData) && cachedItem) {
            const cachedDesc = resolveDescription(cachedItem);
            if (cachedDesc) {
              finalData = { ...finalData, description: cachedDesc };
            }
          }
          if (!active) return;
          setCert(finalData);
          if (finalData?.title) {
            document.title = `${finalData.title} — Ahmad Duwi Setianto`;
          }
        } catch {
          if (!active) return;
          setCert(cachedItem);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCertificate();

    return () => {
      active = false;
    };
  }, [id]);

  const imageUrl = useMemo(() => (cert ? extractMediaUrl(cert) : ""), [cert]);

  const descriptionText = useMemo(
    () => stripHtmlIfNeeded(resolveDescription(cert)),
    [cert],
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
        .cert-detail-card {
          border-radius: 20px;
          background: #0d1117;
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 28px;
          max-width: 100%;
          box-sizing: border-box;
        }
        @media (min-width: 861px) {
          .cert-detail-card {
            padding: 32px;
          }
        }
        .cert-detail-media-box {
          width: 100%;
          max-width: 100%;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.09);
          background: #090d13;
          margin: 20px 0 24px;
        }
        .cert-detail-media-box img {
          display: block;
          width: 100%;
          max-width: 100%;
          height: auto;
          max-height: 460px;
          object-fit: contain;
        }
        .cert-detail-title {
          font-size: clamp(22px, 3.2vw, 34px);
          line-height: 1.22;
          margin: 12px 0 0;
          word-break: break-word;
          color: #f8fafc;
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
          .detail-prose {
            font-size: 14px;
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

      <Navbar currentRoute={currentRoute} activeSection="#certificates" />

      <main className="story-flow">
        <section className="s subpage-shell" aria-label="Detail Sertifikat">
          <div className="w" style={{ maxWidth: 860 }}>
            <div style={{ marginBottom: 16 }}>
              <a href="#/certificates" className="btn sm">
                <span
                  className="ms"
                  style={{ fontSize: 16 }}
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span>Kembali ke Sertifikat</span>
              </a>
            </div>

            {loading && !cert ? (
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

                <div className="detail-section-block">
                  <p
                    className="mono"
                    style={{ color: "var(--lime)", marginBottom: 10 }}
                  >
                    DETAIL KOMPETENSI &amp; DESKRIPSI
                  </p>
                  <div className="detail-prose">
                    {descriptionText ||
                      "Sertifikat kompetensi dan pelatihan yang mendukung penguasaan materi serta penerapan praktis sesuai bidang terkait."}
                  </div>
                </div>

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
    </>
  );
}
