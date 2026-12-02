import { useEffect, useMemo, useState } from "react";
import api from "../api";

const HERO_STATS = [
  { value: "3,66", label: "IPK S1 Teknologi Informasi" },
  { value: "4+", label: "Aplikasi & Proyek Web" },
  { value: "2", label: "Sertifikasi Kompetensi" },
];

const DEFAULT_EXPERIENCE = [
  {
    period: "2022 — 2026",
    role: "S1 Teknologi Informasi",
    place: "ITSNU Pekalongan · IPK 3,66",
    description:
      "Menempuh pendidikan di bidang teknologi informasi dengan fokus pada sistem informasi, pengelolaan data, pengembangan aplikasi web, serta penerapan teknologi untuk mendukung proses kerja.",
  },
  {
    period: "Magang",
    role: "Web & UI Developer Intern",
    place: "Creatifa Multimedia",
    description:
      "Berkontribusi dalam pengembangan antarmuka web pengelolaan data pelanggan, penyesuaian tampilan halaman, serta dokumentasi kebutuhan fitur bersama tim.",
  },
  {
    period: "Sertifikasi",
    role: "Junior Web Developer & Graphic Designer",
    place: "LSP TIK & BBPVP Semarang",
    description:
      "Mengikuti pelatihan vokasi dan uji kompetensi di bidang pemrograman web terstruktur, pengelolaan basis data, serta penyusunan materi visual komunikasi.",
  },
];

const OFFICE_SKILL_KEYWORDS =
  /\b(word|excel|office|admin|administrasi|arsip|archiv|data entry|dokumen|rekap)\b/i;

function detectSkillCategory(skill) {
  const text = `${skill.name || ""} ${skill.description || ""}`;
  return OFFICE_SKILL_KEYWORDS.test(text) ? "office" : "programming";
}

function isImageAsset(value) {
  const val = (value || "").trim();
  return (
    val.startsWith("data:image/") ||
    val.startsWith("http://") ||
    val.startsWith("https://") ||
    val.startsWith("/")
  );
}

function renderSkillIcon(skill) {
  const iconVal = (skill.icon || "").trim();

  if (isImageAsset(iconVal)) {
    return (
      <div
        className="skill-logo-clean"
        style={{
          width: 50,
          height: 50,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          background: "transparent",
          border: "none",
          boxShadow: "none",
          padding: 0,
        }}
      >
        <img
          src={iconVal}
          alt={skill.name}
          loading="lazy"
          style={{
            width: 48,
            height: 48,
            objectFit: "contain",
            display: "block",
            background: "transparent",
            border: "none",
            boxShadow: "none",
          }}
        />
      </div>
    );
  }

  return (
    <div className="skill-pro-icon">
      <span className="ms" aria-hidden="true">
        {iconVal || "code"}
      </span>
    </div>
  );
}

export default function Portfolio() {
  const [apiSkills, setApiSkills] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [experiences, setExperiences] = useState(DEFAULT_EXPERIENCE);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [contactStatus, setContactStatus] = useState("");

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.get("/skills"),
      api.get("/certificates"),
      api.get("/projects"),
      api.get("/experiences"),
    ]).then(([skillsRes, certsRes, projectsRes, expRes]) => {
      if (!active) return;
      if (skillsRes.status === "fulfilled") {
        setApiSkills(skillsRes.value.data?.data || skillsRes.value.data || []);
      }
      if (certsRes.status === "fulfilled") {
        setCertificates(certsRes.value.data?.data || certsRes.value.data || []);
      }
      if (projectsRes.status === "fulfilled") {
        setProjects(
          projectsRes.value.data?.data || projectsRes.value.data || [],
        );
      }
      if (expRes.status === "fulfilled") {
        const list = expRes.value.data?.data || expRes.value.data || [];
        if (Array.isArray(list) && list.length > 0) {
          setExperiences(list);
        }
      }
      setProjectsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const { programmingSkills, officeSkills } = useMemo(() => {
    const prog = [];
    const off = [];
    for (const item of apiSkills) {
      if (detectSkillCategory(item) === "office") {
        off.push(item);
      } else {
        prog.push(item);
      }
    }
    return { programmingSkills: prog, officeSkills: off };
  }, [apiSkills]);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Pesan Portofolio dari ${contactForm.name}`,
    );
    const body = encodeURIComponent(
      `Nama: ${contactForm.name}\nEmail: ${contactForm.email}\n\nPesan:\n${contactForm.message}`,
    );
    window.location.href = `mailto:ahmadduwi2409@gmail.com?subject=${subject}&body=${body}`;
    setContactStatus("Membuka aplikasi email Anda...");
  };

  return (
    <>
      {/* HERO */}
      <section className="s hero" id="home">
        <div className="w">
          <div className="hero-badge" data-aos="fade-down" data-aos-delay="40">
            <span className="hero-badge-dot" />
            <span>Teknologi Informasi · Administrasi &amp; Pengelolaan Data</span>
          </div>

          <h1 data-aos="fade-up" data-aos-delay="100">
            Ahmad Duwi Setianto.
            <br />
            <span className="grad">Solusi IT &amp; Administrasi.</span>
          </h1>

          <p className="lead" data-aos="fade-up" data-aos-delay="180">
            Lulusan S1 Teknologi Informasi ITSNU Pekalongan dengan pengalaman
            pengembangan aplikasi web, pengelolaan basis data, administrasi
            dokumen, dan pengolahan data yang rapi serta terstruktur.
          </p>

          <div className="hero-cta" data-aos="fade-up" data-aos-delay="260">
            <a href="#projects" className="btn p">
              Lihat Proyek
            </a>
            <a href="#contact" className="btn">
              Hubungi Saya
            </a>
          </div>

          <div className="hero-stats" data-aos="fade-up" data-aos-delay="320">
            {HERO_STATS.map((st) => (
              <div className="hero-stat" key={st.label}>
                <div className="hero-stat-val grad">{st.value}</div>
                <div className="hero-stat-lbl">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROFIL */}
      <section className="s" id="about">
        <div className="w">
          <div className="sh" data-aos="fade-up">
            <span className="eyebrow">Profil</span>
            <h2>Ringkasan Singkat</h2>
            <p className="sub">
              Perpaduan pemahaman teknologi informasi, ketelitian administrasi,
              dan komunikasi visual.
            </p>
          </div>

          <div className="about-grid">
            <div className="c" data-aos="fade-up" data-aos-delay="80">
              <p className="about-copy">
                Saya terbiasa bekerja secara sistematis dalam menyusun dokumen,
                mengelola serta merekapitulasi data, mengoperasikan aplikasi
                perkantoran, dan membangun sistem informasi berbasis web.
              </p>
              <p className="about-copy" style={{ marginTop: 14 }}>
                Selama masa studi, magang, dan pelatihan vokasi, saya terbiasa
                berkoordinasi dengan tim, menjaga kerapian arsip dan dokumentasi,
                serta memastikan setiap pekerjaan selesai tepat waktu sesuai
                kebutuhan operasional.
              </p>
            </div>

            <div className="c" data-aos="fade-up" data-aos-delay="160">
              <div className="about-list">
                <div className="about-item">
                  <span className="ms" aria-hidden="true">
                    school
                  </span>
                  <div>
                    <strong>Pendidikan</strong>
                    <span>S1 Teknologi Informasi · ITSNU Pekalongan</span>
                  </div>
                </div>
                <div className="about-item">
                  <span className="ms" aria-hidden="true">
                    description
                  </span>
                  <div>
                    <strong>Administrasi &amp; Data</strong>
                    <span>Dokumen, rekapitulasi data, arsip &amp; pencatatan</span>
                  </div>
                </div>
                <div className="about-item">
                  <span className="ms" aria-hidden="true">
                    code
                  </span>
                  <div>
                    <strong>Pengembangan Web</strong>
                    <span>PHP, Laravel, MySQL, JavaScript &amp; antarmuka web</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KEAHLIAN */}
      <section className="s" id="skills">
        <div className="w">
          <div className="sh" data-aos="fade-up">
            <span className="eyebrow">Keahlian</span>
            <h2>Kompetensi dan Keahlian</h2>
            <p className="sub">
              Kemampuan yang saya kembangkan melalui pendidikan, pengalaman
              praktik, pelatihan, dan pengerjaan proyek.
            </p>
          </div>

          <div className="skill-domains">
            {/* Domain 1: Teknologi Informasi */}
            <div
              className="skill-domain-col"
              data-aos="fade-up"
              data-aos-delay="80"
            >
              <div className="skill-domain-head">
                <h3 className="skill-domain-title">Teknologi Informasi</h3>
                <div className="skill-domain-meta">
                  <span className="skill-domain-hint">Geser →</span>
                  <span className="skill-domain-count">
                    {programmingSkills.length} Kompetensi
                  </span>
                </div>
              </div>

              <div className="skills-pro-grid">
                {programmingSkills.map((skill, idx) => (
                  <article
                    className="skill-pro-card"
                    key={skill.id ?? skill.name}
                    data-aos="fade-up"
                    data-aos-delay={Math.min(100 + idx * 45, 280)}
                  >
                    <div className="skill-pro-top">
                      {renderSkillIcon(skill)}
                    </div>

                    <h3 className="skill-pro-name">{skill.name}</h3>
                    <p className="skill-pro-desc">{skill.description}</p>
                  </article>
                ))}
              </div>
            </div>

            {/* Domain 2: Administrasi dan Pengelolaan Data */}
            <div
              className="skill-domain-col"
              data-aos="fade-up"
              data-aos-delay="140"
            >
              <div className="skill-domain-head">
                <h3 className="skill-domain-title">
                  Administrasi dan Pengelolaan Data
                </h3>
                <div className="skill-domain-meta">
                  <span className="skill-domain-hint">Geser →</span>
                  <span className="skill-domain-count">
                    {officeSkills.length} Kompetensi
                  </span>
                </div>
              </div>

              <div className="skills-pro-grid">
                {officeSkills.map((skill, idx) => (
                  <article
                    className="skill-pro-card"
                    key={skill.id ?? skill.name}
                    data-aos="fade-up"
                    data-aos-delay={Math.min(120 + idx * 45, 280)}
                  >
                    <div className="skill-pro-top">
                      {renderSkillIcon(skill)}
                    </div>

                    <h3 className="skill-pro-name">{skill.name}</h3>
                    <p className="skill-pro-desc">{skill.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERTIFIKAT */}
      <section className="s" id="certificates">
        <div className="w">
          <div className="sh" data-aos="fade-up">
            <span className="eyebrow">Sertifikat</span>
            <h2>Sertifikasi &amp; Pelatihan</h2>
            <p className="sub">
              Bukti kompetensi dan pelatihan resmi yang telah ditempuh.
            </p>
          </div>

          {certificates.length === 0 ? (
            <div className="c" data-aos="fade-up">
              <p className="mu" style={{ margin: 0 }}>
                Data sertifikat sedang dimuat atau belum ditambahkan.
              </p>
            </div>
          ) : (
            <div className="certs-pro-grid">
              {certificates.map((cert, idx) => (
                <a
                  href={`#/certificates/${cert.id}`}
                  className="cert-pro-card"
                  key={cert.id}
                  data-aos="fade-up"
                  data-aos-delay={Math.min(80 + idx * 60, 260)}
                >
                  <div className="cert-pro-img-wrap">
                    {cert.image ? (
                      <img
                        src={cert.image}
                        alt={cert.title}
                        className="cert-pro-img"
                        loading="lazy"
                      />
                    ) : (
                      <div className="cert-pro-placeholder">
                        <span className="ms" aria-hidden="true">
                          workspace_premium
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="cert-pro-body">
                    <div className="cert-pro-issuer mono">{cert.issuer}</div>
                    <h3 className="cert-pro-title">{cert.title}</h3>
                    <div className="cert-pro-meta">
                      <span className="cert-pro-date mono">
                        {cert.issued_date}
                      </span>
                      <span className="cert-pro-link">
                        Lihat Detail
                        <span className="ms" aria-hidden="true">
                          arrow_forward
                        </span>
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* PROYEK */}
      <section className="s" id="projects">
        <div className="w">
          <div className="sh" data-aos="fade-up">
            <span className="eyebrow">Proyek</span>
            <h2>Karya &amp; Sistem yang Dibangun</h2>
            <p className="sub">
              Aplikasi web dan sistem informasi yang telah dikembangkan.
            </p>
          </div>

          {projectsLoading ? (
            <div className="projects-pro-grid">
              {[0, 1, 2].map((n) => (
                <div
                  className="project-pro-card project-skeleton-card"
                  key={n}
                  aria-hidden="true"
                >
                  <div className="project-skeleton-line sm" />
                  <div className="project-skeleton-line md" />
                  <div className="project-skeleton-line lg" />
                </div>
              ))}
            </div>
          ) : (
            <div className="projects-pro-grid">
              {projects.map((proj, idx) => (
                <a
                  href={`#/projects/${proj.id}`}
                  className="project-pro-card"
                  key={proj.id}
                  data-aos="fade-up"
                  data-aos-delay={Math.min(80 + idx * 60, 260)}
                >
                  <div className="project-pro-top">
                    <div className="project-pro-icon">
                      <span className="ms" aria-hidden="true">
                        {proj.icon || "deployed_code"}
                      </span>
                    </div>
                    <span className="project-pro-arrow ms" aria-hidden="true">
                      north_east
                    </span>
                  </div>

                  <h3 className="project-pro-title">{proj.title}</h3>
                  <p className="project-pro-summary">{proj.summary}</p>

                  {Array.isArray(proj.tags) && proj.tags.length > 0 && (
                    <div className="project-pro-tags">
                      {proj.tags.map((tag) => (
                        <span className="project-pro-tag mono" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RIWAYAT */}
      <section className="s" id="experience">
        <div className="w">
          <div className="sh" data-aos="fade-up">
            <span className="eyebrow">Riwayat</span>
            <h2>Pendidikan &amp; Pengalaman</h2>
            <p className="sub">
              Perjalanan akademik, pengalaman praktik kerja, dan sertifikasi.
            </p>
          </div>

          <div className="exp-pro-grid">
            {experiences.map((item, idx) => (
              <article
                className="exp-pro-card"
                key={item.id ?? item.role}
                data-aos="fade-up"
                data-aos-delay={Math.min(80 + idx * 60, 260)}
              >
                <div>
                  {item.image && (
                    <div
                      style={{
                        marginBottom: 14,
                        borderRadius: 12,
                        overflow: "hidden",
                        border: "1px solid rgba(255, 255, 255, 0.08)",
                        aspectRatio: "16 / 9",
                        background: "rgba(255, 255, 255, 0.03)",
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.role}
                        loading="lazy"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    </div>
                  )}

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

                  <p className="exp-pro-place mono">{item.place}</p>
                  <h3 className="exp-pro-role">{item.role}</h3>
                  <p className="exp-pro-desc">
                    {item.description || item.desc}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* KONTAK */}
      <section className="s" id="contact">
        <div className="w">
          <div className="sh" data-aos="fade-up">
            <span className="eyebrow">Kontak</span>
            <h2>Mari Terhubung</h2>
            <p className="sub">
              Terbuka untuk peluang kerja di bidang IT, administrasi, maupun
              kolaborasi proyek.
            </p>
          </div>

          <div className="contact-grid">
            <form
              className="c"
              onSubmit={handleContactSubmit}
              data-aos="fade-up"
              data-aos-delay="80"
            >
              <div className="field">
                <label className="mono mu">Nama</label>
                <input
                  value={contactForm.name}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, name: e.target.value })
                  }
                  placeholder="Nama lengkap Anda"
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">Email</label>
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, email: e.target.value })
                  }
                  placeholder="nama@email.com"
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">Pesan</label>
                <textarea
                  rows="4"
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, message: e.target.value })
                  }
                  placeholder="Tuliskan pesan atau keperluan Anda..."
                  required
                />
              </div>
              <button type="submit" className="btn p">
                Kirim Pesan
              </button>
              {contactStatus && (
                <p
                  className="mono"
                  style={{
                    marginTop: 12,
                    fontSize: 12.5,
                    color: "var(--lime)",
                  }}
                >
                  {contactStatus}
                </p>
              )}
            </form>

            <div className="c" data-aos="fade-up" data-aos-delay="160">
              <div className="contact-info">
                <a href="mailto:ahmadduwi2409@gmail.com" className="ci">
                  <span className="ms" aria-hidden="true">
                    mail
                  </span>
                  <div>
                    <strong>Email</strong>
                    <span>ahmadduwi2409@gmail.com</span>
                  </div>
                </a>
                <a
                  href="https://wa.me/6285727922191"
                  target="_blank"
                  rel="noreferrer"
                  className="ci"
                >
                  <span className="ms" aria-hidden="true">
                    chat
                  </span>
                  <div>
                    <strong>WhatsApp</strong>
                    <span>+62 857-2792-2191</span>
                  </div>
                </a>
                <div className="ci">
                  <span className="ms" aria-hidden="true">
                    location_on
                  </span>
                  <div>
                    <strong>Domisili</strong>
                    <span>Kabupaten Pekalongan, Jawa Tengah</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}