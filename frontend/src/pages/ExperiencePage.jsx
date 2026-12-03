import { useEffect, useMemo, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SectionAmbient from "../components/SectionAmbient";
import { EXPERIENCE } from "../data/portfolioData";
import "../electric-cloud-theme.css";

const normalizeExperienceList = (rawList) => {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return EXPERIENCE;
  }

  const mapped = rawList.map((item, idx) => ({
    id: item.id ?? `api-exp-${idx}`,
    period: item.period || item.year || item.duration || "Periode",
    role: item.role || item.title || item.position || "Pengalaman & Pendidikan",
    place:
      item.place || item.institution || item.company || item.location || "",
    desc: item.desc || item.description || item.summary || "",
  }));

  const seen = new Set(
    mapped.map(
      (m) => `${m.role.toLowerCase().trim()}|${m.period.toLowerCase().trim()}`,
    ),
  );
  const extras = EXPERIENCE.filter(
    (base) =>
      !seen.has(
        `${(base.role || "").toLowerCase().trim()}|${(base.period || "").toLowerCase().trim()}`,
      ),
  );

  return mapped.length >= EXPERIENCE.length ? mapped : [...mapped, ...extras];
};

export default function ExperiencePage({ currentRoute }) {
  const [items, setItems] = useState(EXPERIENCE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("theme", "dark");
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "Pendidikan dan Pengalaman — Ahmad Duwi Setianto";

    let active = true;
    Promise.allSettled([api.get("/experiences"), api.get("/experience")])
      .then(([expsRes, expSingleRes]) => {
        if (!active) return;
        const rows =
          expsRes.status === "fulfilled" &&
          Array.isArray(expsRes.value?.data?.data ?? expsRes.value?.data) &&
          (expsRes.value?.data?.data ?? expsRes.value?.data).length > 0
            ? (expsRes.value?.data?.data ?? expsRes.value?.data)
            : expSingleRes.status === "fulfilled"
              ? (expSingleRes.value?.data?.data ??
                expSingleRes.value?.data ??
                [])
              : [];

        if (rows.length > 0) {
          setItems(normalizeExperienceList(rows));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const experienceList = useMemo(() => normalizeExperienceList(items), [items]);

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
        .exp-clean-grid {
          display: grid !important;
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          gap: 18px !important;
          margin-top: 28px !important;
          align-items: stretch !important;
        }
        @media (max-width: 1024px) {
          .exp-clean-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 640px) {
          .exp-clean-grid {
            grid-template-columns: 1fr !important;
            gap: 14px !important;
          }
        }
        .exp-clean-card {
          border-radius: 18px !important;
          background: rgba(13, 17, 23, 0.92) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          padding: 22px !important;
          box-sizing: border-box !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: flex-start !important;
          transition: transform 0.22s ease, border-color 0.22s ease !important;
          will-change: transform;
        }
        .exp-clean-card:hover {
          transform: translateY(-3px) !important;
          border-color: rgba(198, 248, 6, 0.35) !important;
        }
        .exp-clean-card h3,
        .exp-clean-card p {
          word-break: break-word;
        }
      `}</style>

      <Navbar currentRoute={currentRoute} activeSection="#experience" />

      <main className="story-flow">
        <section
          className="s subpage-shell section-ambient-wrap"
          aria-label="Pendidikan dan Pengalaman"
        >
          <SectionAmbient />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="sec-header-center">
              <span className="sec-kicker-pill">Riwayat</span>
              <h2>
                Pendidikan dan <span className="h2-lime">Pengalaman</span>
              </h2>
              <p className="mu">
                Perjalanan pendidikan dan pengalaman yang membentuk kemampuan
                serta pemahaman saya dalam bidang teknologi informasi dan
                pekerjaan profesional.
              </p>
            </div>

            {loading ? (
              <p className="mono mu" style={{ textAlign: "center" }}>
                Memuat data pendidikan dan pengalaman...
              </p>
            ) : (
              <div className="exp-clean-grid">
                {experienceList.map((item, idx) => (
                  <article className="exp-clean-card" key={item.id ?? idx}>
                    <div className="exp-pro-top">
                      <span className="exp-pro-period mono">{item.period}</span>
                      <span
                        className="ms"
                        style={{ fontSize: 18, color: "var(--lime)" }}
                        aria-hidden="true"
                      >
                        verified
                      </span>
                    </div>

                    {item.place && (
                      <p className="exp-pro-place mono">{item.place}</p>
                    )}
                    <h3 className="exp-pro-role">{item.role}</h3>
                    {item.desc && <p className="exp-pro-desc">{item.desc}</p>}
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
