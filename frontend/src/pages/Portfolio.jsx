import { useEffect, useMemo, useRef, useState } from "react";
import api from "../api";
import AnimatedList from "../components/AnimatedList";
import DarkVeil from "../components/DarkVeil";
import Folder from "../components/Folder";
import LanyardCanvas from "../components/LanyardCanvas";
import Navbar from "../components/Navbar";
import SmokeCursor from "../components/SmokeCursor";
import "../components/SkillsHorizontal.css";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "https://portofolio-ads-api.wasmer.app/api"
).replace(/\/api\/?$/, "");

const resolveAssetUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) return trimmed;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(trimmed)) {
    return trimmed.replace(
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i,
      API_ORIGIN,
    );
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `${API_ORIGIN}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
};

const DEFAULT_PROGRAMMING_SKILLS = [
  {
    id: "prog-it-support",
    name: "Dasar IT & Troubleshooting",
    category: "programming",
    icon: "computer",
    description:
      "Pemahaman dasar penggunaan komputer, instalasi perangkat lunak, pemeriksaan kendala umum, dan penanganan masalah teknis sederhana.",
    percentage: 78,
  },
  {
    id: "prog-operating-system",
    name: "Sistem Operasi & Perangkat Komputer",
    category: "programming",
    icon: "settings",
    description:
      "Pemahaman dasar sistem operasi Windows, pengaturan perangkat, pengelolaan file, serta penggunaan aplikasi pendukung pekerjaan.",
    percentage: 78,
  },
  {
    id: "prog-frontend",
    name: "HTML & CSS",
    category: "programming",
    icon: "web",
    description:
      "Pemahaman dasar pembuatan dan penyesuaian tampilan halaman web menggunakan HTML dan CSS.",
    percentage: 75,
  },
  {
    id: "prog-javascript",
    name: "Dasar JavaScript",
    category: "programming",
    icon: "terminal",
    description:
      "Pemahaman dasar logika pemrograman dan penambahan interaksi sederhana pada halaman web.",
    percentage: 70,
  },
  {
    id: "prog-qa",
    name: "Pengujian Aplikasi",
    category: "programming",
    icon: "bug_report",
    description:
      "Pemeriksaan fungsi aplikasi, pengujian fitur dasar, identifikasi kendala, dan pencatatan hasil pengujian.",
    percentage: 76,
  },
];

const ADMIN_OFFICE_SKILLS = [
  {
    id: "office-word",
    name: "Microsoft Word",
    category: "office",
    icon: "description",
    description:
      "Pembuatan dan pengeditan dokumen, penyusunan surat, pengaturan format, serta penyiapan laporan administrasi.",
    percentage: 85,
  },
  {
    id: "office-excel",
    name: "Microsoft Excel",
    category: "office",
    icon: "table_chart",
    description:
      "Penggunaan spreadsheet, rumus dasar, pengurutan dan penyaringan, serta pembuatan rekapitulasi sederhana.",
    percentage: 78,
  },
  {
    id: "office-suite",
    name: "Microsoft Office",
    category: "office",
    icon: "workspaces",
    description:
      "Penggunaan Word, Excel, dan PowerPoint untuk mendukung pekerjaan administrasi dan kebutuhan operasional.",
    percentage: 82,
  },
  {
    id: "office-administration",
    name: "Administrasi & Pencatatan",
    category: "office",
    icon: "assignment",
    description:
      "Pencatatan kegiatan, pemeriksaan kelengkapan berkas, penyusunan rekap, dan penataan dokumen administrasi.",
    percentage: 82,
  },
  {
    id: "office-archiving",
    name: "Pengarsipan Dokumen",
    category: "office",
    icon: "folder_managed",
    description:
      "Penataan dan pengelompokan arsip fisik maupun operasional agar dokumen mudah ditemukan dan digunakan kembali.",
    percentage: 84,
  },
];

const EXPERIENCE = [
  {
    period: "2025 — 2026",
    role: "Mahasiswa Teknologi Informasi",
    place: "ITSNU Pekalongan",
    desc: "Mempelajari dasar teknologi informasi, penggunaan perangkat lunak, pemrograman, analisis kebutuhan sistem, serta penyelesaian masalah secara terstruktur.",
  },
  {
    period: "Pengalaman Magang",
    role: "Peserta Magang — Creatifa Multimedia",
    place: "Creatifa Multimedia",
    desc: "Membantu pembuatan antarmuka (UI) untuk aplikasi web pengelolaan data pelanggan serta mendukung penyesuaian tampilan sesuai kebutuhan proyek.",
  },
  {
    period: "2022 — 2026",
    role: "S1 Teknologi Informasi",
    place: "ITSNU Pekalongan · IPK 3,66",
    desc: "Menempuh pendidikan Teknologi Informasi dengan pembelajaran terkait komputer, aplikasi perkantoran, sistem informasi, pengembangan web, dan pemecahan masalah.",
  },
];

const STORY_CHAPTERS = [
  { href: "#hero", label: "00 · Beranda" },
  { href: "#about", label: "01 · Profil" },
  { href: "#skills", label: "02 · Keahlian" },
  { href: "#certificates", label: "03 · Sertifikat" },
  { href: "#projects", label: "04 · Proyek" },
  { href: "#experience", label: "05 · Pengalaman" },
  { href: "#contact", label: "06 · Kontak" },
];

// Fallback visual bersih tanpa teks agar tidak menumpuk dengan caption kartu
const makeProjectFallback = () =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="55%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#070a14"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="38%" r="45%">
          <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="900" height="1200" fill="url(#bg)"/>
      <rect width="900" height="1200" fill="url(#glow)"/>
      <circle cx="450" cy="430" r="110" fill="rgba(59,130,246,0.12)" stroke="rgba(96,165,250,0.45)" stroke-width="2.5"/>
      <path d="M405 402 L370 430 L405 458 M495 402 L530 430 L495 458 M465 390 L435 470" fill="none" stroke="#93c5fd" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  )}`;

const detectSkillCategory = (skill) => {
  if (skill.category === "office" || skill.category === "programming") {
    return skill.category;
  }
  const text = `${skill.name || ""} ${skill.description || ""}`.toLowerCase();
  if (
    /(word|excel|office|admin|arsip|archiv|data entry|administrasi)/.test(text)
  ) {
    return "office";
  }
  return "programming";
};

const smoothScrollToY = (targetY, duration = 750) => {
  const startY = window.scrollY;
  const diff = targetY - startY;
  if (Math.abs(diff) < 2) return;

  const startTime = performance.now();
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutCubic(progress);
    window.scrollTo(0, startY + diff * eased);
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
};

export default function Portfolio({ currentRoute }) {
  const heroRef = useRef(null);
  const projectsSectionRef = useRef(null);
  const projectsViewportRef = useRef(null);
  const projectsTrackRef = useRef(null);
  const projectsBarRef = useRef(null);

  const [apiSkills, setApiSkills] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("#hero");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setTersalin] = useState(false);
  const [themeMode, setThemeMode] = useState(
    () => localStorage.getItem("theme") || "dark",
  );
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 860);

  useEffect(() => {
    document.title =
      "Ahmad Duwi Setianto — Portofolio Staff IT & Administrasi";

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute(
      "content",
      "Portofolio Ahmad Duwi Setianto, lulusan S1 Teknologi Informasi ITSNU Pekalongan. Siap mendukung operasional Staff IT, troubleshooting, pengembangan web, dan administrasi perkantoran.",
    );

    const scriptId = "seo-person-schema";
    let ldScript = document.getElementById(scriptId);
    if (!ldScript) {
      ldScript = document.createElement("script");
      ldScript.id = scriptId;
      ldScript.type = "application/ld+json";
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Ahmad Duwi Setianto",
      jobTitle: "Staff IT & Administrasi",
      url: "https://ahmad-duwi-setianto.vercel.app/",
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "ITSNU Pekalongan",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Pekalongan",
        addressRegion: "Jawa Tengah",
        addressCountry: "ID",
      },
      sameAs: [
        "https://www.linkedin.com/in/ahmad-duwi-setianto-47970228b/",
        "https://github.com/AhmadDuwiSetianto",
      ],
    });
  }, []);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (
      !window.location.hash ||
      window.location.hash === "#/" ||
      window.location.hash === "#home/"
    ) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 860);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    Promise.allSettled([
      api.get("/skills"),
      api.get("/certificates"),
      api.get("/projects"),
    ]).then(([skillsRes, certsRes, projectsRes]) => {
      if (skillsRes.status === "fulfilled") {
        setApiSkills(skillsRes.value.data?.data || skillsRes.value.data || []);
      }
      if (certsRes.status === "fulfilled") {
        setCertificates(certsRes.value.data?.data || certsRes.value.data || []);
      }
      if (projectsRes.status === "fulfilled") {
        setProjects(projectsRes.value.data?.data || projectsRes.value.data || []);
      }
      setProjectsLoading(false);
    });
  }, []);

  const { programmingSkills, officeSkills } = useMemo(() => {
    const normalizedApi = apiSkills.map((s) => ({
      ...s,
      category: detectSkillCategory(s),
    }));

    const apiProg = normalizedApi.filter((s) => s.category === "programming");
    const apiOffice = normalizedApi.filter((s) => s.category === "office");

    const progList = apiProg.length > 0 ? apiProg : DEFAULT_PROGRAMMING_SKILLS;

    const existingOfficeNames = new Set(
      apiOffice.map((s) => s.name.toLowerCase()),
    );
    const extraOffice = ADMIN_OFFICE_SKILLS.filter(
      (s) => !existingOfficeNames.has(s.name.toLowerCase()),
    );

    return {
      programmingSkills: progList,
      officeSkills: [...apiOffice, ...extraOffice],
    };
  }, [apiSkills]);

  useEffect(() => {
    const aosElements = Array.from(document.querySelectorAll("[data-aos]"));
    if (!aosElements.length) return;

    aosElements.forEach((el) => {
      const delay = Math.min(Number(el.getAttribute("data-aos-delay") || 0), 320);
      el.style.setProperty("--aos-delay", `${delay}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("aos-animate");
          } else {
            entry.target.classList.remove("aos-animate");
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -16px 0px",
      },
    );

    aosElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [programmingSkills, officeSkills, certificates, projects]);

  /* Scroll-driven Horizontal Track untuk Proyek Pilihan */
  useEffect(() => {
    const sectionEl = projectsSectionRef.current;
    const viewportEl = projectsViewportRef.current;
    const trackEl = projectsTrackRef.current;
    const barEl = projectsBarRef.current;

    if (!sectionEl || !viewportEl || !trackEl) return;

    let maxTranslate = 0;
    let ticking = false;

    const updateHorizontalPosition = () => {
      ticking = false;
      if (maxTranslate <= 0) {
        trackEl.style.transform = "translate3d(0px, 0px, 0px)";
        if (barEl) barEl.style.transform = "scaleX(1)";
        return;
      }

      const rect = sectionEl.getBoundingClientRect();
      const scrollSpan = sectionEl.offsetHeight - window.innerHeight;
      if (scrollSpan <= 0) return;

      const scrolled = Math.min(Math.max(-rect.top, 0), scrollSpan);
      const progress = scrolled / scrollSpan;
      const offsetX = -progress * maxTranslate;

      trackEl.style.transform = `translate3d(${offsetX.toFixed(2)}px, 0px, 0px)`;
      if (barEl) {
        barEl.style.transform = `scaleX(${Math.max(0.06, progress).toFixed(3)})`;
      }
    };

    const measureHorizontalBounds = () => {
      const trackWidth = trackEl.scrollWidth;
      const viewWidth = viewportEl.clientWidth;
      maxTranslate = Math.max(0, trackWidth - viewWidth);

      if (maxTranslate > 0) {
        const vh = Math.max(window.innerHeight, 620);
        sectionEl.style.height = `${vh + maxTranslate}px`;
      } else {
        sectionEl.style.height = "auto";
      }
      updateHorizontalPosition();
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateHorizontalPosition);
      }
    };

    const ro = new ResizeObserver(measureHorizontalBounds);
    ro.observe(viewportEl);
    ro.observe(trackEl);

    const rafId = requestAnimationFrame(measureHorizontalBounds);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measureHorizontalBounds, {
      passive: true,
    });

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measureHorizontalBounds);
    };
  }, [projects, isMobile]);

  useEffect(() => {
    const sectionIds = STORY_CHAPTERS.map((c) => c.href);
    let sectionOffsets = [];
    let ticking = false;

    const measureOffsets = () => {
      sectionOffsets = sectionIds
        .map((href) => {
          const el = document.querySelector(href);
          return el
            ? { href, top: el.getBoundingClientRect().top + window.scrollY }
            : null;
        })
        .filter(Boolean);
    };

    const updateScrollState = () => {
      ticking = false;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const maxScroll = document.documentElement.scrollHeight - vh;

      if (maxScroll > 0) {
        setScrollProgress(Math.min(1, Math.max(0, y / maxScroll)));
      }

      const pos = y + vh * 0.35;
      let current = "#hero";
      for (let i = 0; i < sectionOffsets.length; i++) {
        if (pos >= sectionOffsets[i].top) {
          current = sectionOffsets[i].href;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollState);
      }
    };

    measureOffsets();
    updateScrollState();

    const ro = new ResizeObserver(measureOffsets);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measureOffsets, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measureOffsets);
    };
  }, [certificates, projects]);

  const handleSmoothAnchor = (e, selector, duration = 750) => {
    e.preventDefault();
    if (selector === "#/" || selector === "#hero") {
      smoothScrollToY(0, duration);
      return;
    }
    const target = document.querySelector(selector);
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 24;
      smoothScrollToY(Math.max(0, top), duration);
    }
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText("setiantoahamad02@gmail.com");
    setTersalin(true);
    setTimeout(() => setTersalin(false), 2200);
  };

  const folderCertItems = useMemo(
    () =>
      certificates.map((cert) => {
        const rawImg = cert.image_url || cert.image || cert.file_url;
        return {
          id: cert.id,
          title: cert.title,
          description: `${cert.issuer}${cert.issued_date ? ` · ${cert.issued_date}` : ""}`,
          image: resolveAssetUrl(rawImg) || undefined,
        };
      }),
    [certificates],
  );

  const horizontalProjectItems = useMemo(
    () =>
      projects.map((p, idx) => {
        const tags = Array.isArray(p.tags)
          ? p.tags
          : typeof p.tags === "string"
            ? p.tags.split(",").map((t) => t.trim()).filter(Boolean)
            : [];
        const stackLabel = tags.slice(0, 3).join(" / ") || "Proyek Web";
        const rawImg = p.image_url || p.image || p.thumbnail;
        return {
          id: p.id,
          indexLabel: String(idx + 1).padStart(2, "0"),
          image: resolveAssetUrl(rawImg) || makeProjectFallback(),
          title: p.title || "Proyek Tanpa Judul",
          stack: stackLabel,
          summary: p.summary || p.description || "",
          link: `#/projects/${p.id}`,
        };
      }),
    [projects],
  );

  const renderSkillRow = (skill, _index, isSelected) => (
    <div className="skill-al-row">
      <div className="skill-al-top">
        <div className="skill-al-title">
          <span className="skill-al-icon-box" aria-hidden="true">
            <span className="ms" style={{ fontSize: 18 }}>
              {skill.icon || "code"}
            </span>
          </span>
          <h4>{skill.name}</h4>
        </div>
        <span className="skill-al-pct mono">{skill.percentage}%</span>
      </div>
      <p className="mu skill-al-desc">{skill.description}</p>
      <div className="bar" aria-hidden="true">
        <i
          style={{
            width: `${skill.percentage}%`,
            transform: isSelected ? "scaleX(1)" : undefined,
          }}
        />
      </div>
    </div>
  );

  const isDark = themeMode === "dark";

  return (
    <>
      <SmokeCursor />

      <div
        id="scroll-progress"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <Navbar
        currentRoute={currentRoute}
        activeSection={activeSection}
        onThemeChange={setThemeMode}
      />

      <aside className="story-rail mono" aria-label="Navigasi bab portofolio">
        {STORY_CHAPTERS.map((ch) => (
          <a
            key={ch.href}
            href={ch.href}
            aria-label={ch.label}
            className={activeSection === ch.href ? "active" : ""}
            onClick={(e) => handleSmoothAnchor(e, ch.href, 750)}
          >
            <span className="rail-label">{ch.label}</span>
            <i className="rail-dot" aria-hidden="true" />
          </a>
        ))}
      </aside>

      <div className="unified-darkveil-stage">
        <div
          className="unified-darkveil-sticky"
          aria-hidden="true"
          style={{
            background: isDark
              ? "radial-gradient(ellipse at 50% 18%, rgba(79, 70, 229, 0.22) 0%, #070a14 72%)"
              : "radial-gradient(ellipse at 50% 18%, #e0e7ff 0%, #f8fafc 72%)",
          }}
        >
          <DarkVeil
            color="#4f46e5"
            speed={isMobile ? 0.25 : 0.45}
            scale={1.05}
            flow={1}
            sheen={isMobile ? 0.2 : 0.35}
            glow={isMobile ? 0.25 : 0.42}
            grain={0}
            quality={isMobile ? 0.24 : 0.48}
            mouseInteraction={!isMobile}
            mouseStrength={1}
            intro={false}
            fade={0}
            opacity={isDark ? 0.95 : 0.45}
            lightMode={!isDark}
          />
        </div>

        {/* CHAPTER 00: HERO */}
        <section id="hero" ref={heroRef} aria-label="Beranda">
          <LanyardCanvas heroRef={heroRef} />

          <div className="hc">
            <div>
              <h1>
                <span
                  data-aos="fade-up"
                  data-aos-delay="60"
                  style={{ display: "inline-block" }}
                >
                  Siap mendukung
                </span>{" "}
                <span
                  className="accent-word"
                  data-aos="fade-up"
                  data-aos-delay="120"
                  style={{ display: "inline-block" }}
                >
                  operasional
                </span>{" "}
                <span
                  data-aos="fade-up"
                  data-aos-delay="180"
                  style={{ display: "inline-block" }}
                >
                  IT &amp; administrasi.
                </span>
              </h1>

              <p
                className="mu hero-desc"
                data-aos="fade-up"
                data-aos-delay="220"
              >
                Halo, saya Ahmad, lulusan Teknologi Informasi yang tertarik
                berkarier sebagai Staff IT maupun staf administrasi. Saya
                memiliki kemampuan dasar komputer dan aplikasi perkantoran,
                teliti dalam menangani dokumen, serta siap mempelajari kebutuhan
                dan prosedur kerja perusahaan.
              </p>

              <div className="hero-cta">
                <a
                  className="btn p"
                  href="#/projects"
                  aria-label="Lihat daftar proyek"
                  data-aos="fade-up"
                  data-aos-delay="260"
                >
                  <span>Lihat Proyek</span>
                  <span
                    className="ms"
                    style={{ fontSize: 17 }}
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
                <a
                  className="btn"
                  href="#about"
                  aria-label="Gulir ke bagian Tentang Saya"
                  data-aos="fade-up"
                  data-aos-delay="300"
                  onClick={(e) => handleSmoothAnchor(e, "#about", 750)}
                >
                  <span>Tentang Saya</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <main className="story-flow">
          {/* CHAPTER 01: ABOUT */}
          <section className="s alt story-chapter" id="about">
            <div className="w">
              <div className="sh">
                <div>
                  <span className="story-eyebrow mono" data-aos="fade-up">
                    Bab 01 · Profil &amp; Tujuan
                  </span>
                  <h2 data-aos="fade-up" data-aos-delay="60">
                    Tentang Saya
                  </h2>
                  <p
                    className="mu story-lead"
                    data-aos="fade-up"
                    data-aos-delay="100"
                  >
                    Saya memiliki latar belakang pendidikan Teknologi Informasi
                    dan tertarik berkarier sebagai Staff IT maupun staf
                    administrasi. Saya ingin menerapkan kemampuan komputer,
                    penggunaan aplikasi perkantoran, pengelolaan dokumen, dan
                    pemecahan masalah untuk mendukung kegiatan operasional
                    perusahaan.
                  </p>
                </div>
                <span
                  className="mono mu"
                  data-aos="fade-up"
                  data-aos-delay="120"
                >
                  Pekalongan, Jawa Tengah · Indonesia
                </span>
              </div>

              <div
                style={{ display: "flex", flexDirection: "column", gap: 18 }}
              >
                <div className="c" data-aos="fade-up" data-aos-delay="140">
                  <p className="mono mu">Prinsip Kerja</p>
                  <h3
                    style={{
                      fontSize: "clamp(22px, 2.6vw, 30px)",
                      margin: "12px 0 16px",
                    }}
                  >
                    “Bekerja dengan teliti, berpikir terstruktur, dan terus
                    belajar.”
                  </h3>
                  <p className="mu" style={{ margin: 0 }}>
                    Saya merupakan lulusan S1 Teknologi Informasi yang memiliki
                    minat pada bidang teknologi informasi dan administrasi. Saya
                    memiliki pemahaman penggunaan komputer dan aplikasi
                    perkantoran, penyusunan serta pengarsipan dokumen, dan dasar
                    pengembangan web. Saya senang mempelajari hal baru, bekerja
                    secara teliti, dan membantu menyelesaikan kebutuhan
                    operasional.
                  </p>
                </div>

                <div className="mt" style={{ gridTemplateColumns: "1fr 1fr" }}>
                  <div className="c" data-aos="fade-right" data-aos-delay="160">
                    <p className="mono mu">Komitmen</p>
                    <div className="num">100%</div>
                    <p className="mu" style={{ margin: 0, fontSize: 13.5 }}>
                      Ketelitian, tanggung jawab, dan kemauan belajar.
                    </p>
                  </div>
                  <div className="c" data-aos="fade-left" data-aos-delay="200">
                    <p className="mono mu">Pengembangan</p>
                    <div className="num">IT</div>
                    <p className="mu" style={{ margin: 0, fontSize: 13.5 }}>
                      Teknologi Informasi &amp; Administrasi.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="story-bridge" aria-hidden="true">
            <span className="story-bridge-line" />
          </div>

          {/* CHAPTER 02: SKILLS */}
          <section className="s story-chapter" id="skills">
            <div className="w">
              <div className="sh">
                <div>
                  <span className="story-eyebrow mono" data-aos="fade-up">
                    Bab 02 · Keahlian
                  </span>
                  <h2 data-aos="fade-up" data-aos-delay="60">
                    Keahlian
                  </h2>
                  <p
                    className="mu story-lead"
                    data-aos="fade-up"
                    data-aos-delay="100"
                  >
                    Kemampuan dasar teknologi informasi dan administrasi yang
                    dapat mendukung pekerjaan teknis maupun kegiatan operasional
                    kantor.
                  </p>
                </div>
                <span
                  className="mono mu"
                  data-aos="fade-up"
                  data-aos-delay="120"
                >
                  Teknologi Informasi &amp; Administrasi
                </span>
              </div>

              <div className="skills-2col">
                <div
                  className="skills-col"
                  data-aos="fade-right"
                  data-aos-delay="140"
                >
                  <div className="skills-col-header">
                    <h3>Dasar IT &amp; Komputer</h3>
                    <span className="skills-col-badge mono">
                      01 · {programmingSkills.length} Keahlian
                    </span>
                  </div>

                  <AnimatedList
                    items={programmingSkills}
                    renderItem={renderSkillRow}
                    animation="pop"
                    animateOnce={false}
                    stagger={0.04}
                    theme={themeMode}
                    accentColor={isDark ? "#3b82f6" : "#2563eb"}
                    width="100%"
                    maxHeight={isMobile ? 350 : 430}
                    radius={14}
                    gap={10}
                    showGradients={true}
                    fadeSize={44}
                  />

                  <div className="skills-col-hint mono mu">
                    <span>
                      Arahkan kursor, gulir, atau gunakan tombol panah ↑↓
                    </span>
                    <span aria-hidden="true">↕</span>
                  </div>
                </div>

                <div
                  className="skills-col"
                  data-aos="fade-left"
                  data-aos-delay="180"
                >
                  <div className="skills-col-header">
                    <h3>Administrasi Perkantoran</h3>
                    <span className="skills-col-badge mono">
                      02 · {officeSkills.length} Keahlian
                    </span>
                  </div>

                  <AnimatedList
                    items={officeSkills}
                    renderItem={renderSkillRow}
                    animation="pop"
                    animateOnce={false}
                    stagger={0.04}
                    theme={themeMode}
                    accentColor={isDark ? "#3b82f6" : "#2563eb"}
                    width="100%"
                    maxHeight={isMobile ? 350 : 430}
                    radius={14}
                    gap={10}
                    showGradients={true}
                    fadeSize={44}
                  />

                  <div className="skills-col-hint mono mu">
                    <span>
                      Arahkan kursor, gulir, atau gunakan tombol panah ↑↓
                    </span>
                    <span aria-hidden="true">↕</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="story-bridge" aria-hidden="true">
            <span className="story-bridge-line" />
          </div>

          {/* CHAPTER 03: CERTIFICATES */}
          <section
            className="s alt story-chapter"
            id="certificates"
            style={{ overflow: "visible" }}
          >
            <div className="w" style={{ overflow: "visible" }}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  gap: isMobile ? 10 : 16,
                  marginBottom: isMobile ? 20 : 28,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <span className="story-eyebrow mono" data-aos="fade-up">
                    Bab 03 · Pencapaian
                  </span>
                  <h2
                    data-aos="fade-up"
                    data-aos-delay="60"
                    style={{ fontSize: isMobile ? 22 : undefined, margin: 0 }}
                  >
                    Sertifikat &amp; Pelatihan
                  </h2>
                  <span
                    className="mono mu"
                    data-aos="fade-up"
                    data-aos-delay="100"
                    style={{
                      display: "block",
                      fontSize: isMobile ? 10.5 : 13,
                      marginTop: 6,
                    }}
                  >
                    Klik folder untuk melihat sertifikat
                  </span>
                </div>
                <a
                  className="btn sm"
                  href="#/certificates"
                  aria-label="Lihat semua sertifikat"
                  data-aos="fade-left"
                  data-aos-delay="120"
                  style={{
                    flexShrink: 0,
                    whiteSpace: "nowrap",
                    padding: isMobile ? "7px 10px" : undefined,
                    fontSize: isMobile ? 11 : undefined,
                  }}
                >
                  <span>Semua ({certificates.length})</span>
                  <span
                    className="ms"
                    style={{ fontSize: isMobile ? 13 : 15 }}
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
              </div>

              {certificates.length === 0 ? (
                <p className="mu" data-aos="fade-up">
                  Belum ada sertifikat yang ditambahkan.
                </p>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: isMobile ? 18 : 26,
                    width: "100%",
                    overflow: "visible",
                  }}
                >
                  <div
                    className="cert-folder-stage"
                    data-aos="zoom-in"
                    data-aos-delay="140"
                    style={{
                      width: "100%",
                      paddingTop: isMobile ? 36 : 52,
                      paddingBottom: 4,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: isMobile ? 12 : 18,
                      overflow: "visible",
                      position: "relative",
                      zIndex: 3,
                    }}
                  >
                    <div
                      style={{
                        transform: isMobile ? "scale(0.82)" : "scale(1.05)",
                        transformOrigin: "center center",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "visible",
                      }}
                    >
                      <Folder
                        label="Certificates"
                        mode="flap"
                        variant="solid"
                        layout="spread"
                        color={isDark ? "#2563eb" : "#3b82f6"}
                        paperColor={isDark ? "#1e2230" : "#ffffff"}
                        frost={0}
                        size={1.2}
                        theme={themeMode}
                        items={folderCertItems}
                        onItemClick={(item) => {
                          if (item?.id)
                            window.location.hash = `#/certificates/${item.id}`;
                        }}
                      />
                    </div>
                    <p
                      className="mono mu"
                      style={{
                        margin: 0,
                        fontSize: isMobile ? 11 : 12.5,
                        textAlign: "center",
                      }}
                    >
                      Klik folder untuk melihat isi
                    </p>
                  </div>

                  <div className="cert-horizontal-row">
                    {certificates.map((cert, i) => (
                      <a
                        key={cert.id}
                        href={`#/certificates/${cert.id}`}
                        aria-label={`Detail sertifikat ${cert.title}`}
                        className="c cert-horizontal-card"
                        data-aos="fade-up"
                        data-aos-delay={Math.min(120 + i * 50, 300)}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <span
                            className="mono"
                            style={{
                              display: "block",
                              color: "var(--ac)",
                              fontSize: isMobile ? 10.5 : 12,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {String(i + 1).padStart(2, "0")} · {cert.issuer}
                          </span>
                          <h4
                            style={{
                              fontSize: isMobile ? 15 : 18,
                              margin: "4px 0",
                              lineHeight: 1.3,
                            }}
                          >
                            {cert.title}
                          </h4>
                          {cert.issued_date && (
                            <p
                              className="mu"
                              style={{
                                margin: 0,
                                fontSize: isMobile ? 11.5 : 13.5,
                              }}
                            >
                              Diterbitkan {cert.issued_date}
                            </p>
                          )}
                        </div>
                        <span
                          className="ms"
                          aria-hidden="true"
                          style={{
                            color: "var(--ac)",
                            flexShrink: 0,
                            fontSize: isMobile ? 17 : 20,
                          }}
                        >
                          arrow_outward
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          <div className="story-bridge" aria-hidden="true">
            <span className="story-bridge-line" />
          </div>

          {/* CHAPTER 04: PROJECTS */}
          <section
            className="story-chapter"
            id="projects"
            ref={projectsSectionRef}
            style={{ position: "relative" }}
          >
            <div
              style={{
                position: "sticky",
                top: 0,
                minHeight: isMobile ? "auto" : "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: isMobile ? "64px 0 36px" : "84px 0 44px",
              }}
            >
              <div className="w">
                <div className="sh" style={{ marginBottom: isMobile ? 18 : 26 }}>
                  <div>
                    <span className="story-eyebrow mono">
                      Bab 04 · Karya Terpilih
                    </span>
                    <h2>Proyek Pilihan</h2>
                    <span className="mono mu">
                      Scroll ke bawah untuk menggeser proyek · Ketuk kartu untuk
                      detail
                    </span>
                  </div>
                  <a
                    className="btn sm"
                    href="#/projects"
                    aria-label="Lihat semua proyek"
                  >
                    <span>Semua proyek ({projects.length})</span>
                    <span
                      className="ms"
                      style={{ fontSize: 15 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </a>
                </div>

                {projectsLoading ? (
                  <p className="mu mono">Memuat daftar proyek...</p>
                ) : horizontalProjectItems.length === 0 ? (
                  <p className="mu">Belum ada project yang ditambahkan.</p>
                ) : (
                  <>
                    <div
                      ref={projectsViewportRef}
                      style={{
                        width: "100%",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        ref={projectsTrackRef}
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          gap: isMobile ? 16 : 24,
                          width: "max-content",
                          willChange: "transform",
                          transform: "translate3d(0px, 0px, 0px)",
                        }}
                      >
                        {horizontalProjectItems.map((item) => (
                          <a
                            key={item.id}
                            href={item.link}
                            aria-label={`Lihat detail proyek ${item.title}`}
                            style={{
                              width: isMobile
                                ? "min(82vw, 320px)"
                                : "clamp(350px, 33vw, 440px)",
                              height: isMobile ? 375 : 430,
                              borderRadius: 20,
                              overflow: "hidden",
                              position: "relative",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "flex-end",
                              flexShrink: 0,
                              border: isDark
                                ? "1px solid rgba(148, 163, 184, 0.22)"
                                : "1px solid rgba(15, 23, 42, 0.14)",
                              background: "#0f172a",
                              boxShadow:
                                "0 20px 40px -18px rgba(2, 6, 23, 0.55)",
                              textDecoration: "none",
                              color: "#ffffff",
                            }}
                          >
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="eager"
                              decoding="async"
                              onError={(e) => {
                                if (e.currentTarget.dataset.fallbackApplied) return;
                                e.currentTarget.dataset.fallbackApplied = "1";
                                e.currentTarget.src = makeProjectFallback();
                              }}
                              style={{
                                position: "absolute",
                                inset: 0,
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                inset: 0,
                                background:
                                  "linear-gradient(180deg, rgba(7,10,20,0.06) 24%, rgba(7,10,20,0.92) 68%, rgba(7,10,20,0.98) 100%)",
                              }}
                            />
                            <div
                              style={{
                                position: "relative",
                                zIndex: 2,
                                padding: isMobile ? 18 : 24,
                              }}
                            >
                              <span
                                className="mono"
                                style={{
                                  display: "block",
                                  fontSize: 11.5,
                                  color: "#60a5fa",
                                  marginBottom: 6,
                                }}
                              >
                                {item.indexLabel} · {item.stack}
                              </span>
                              <h3
                                style={{
                                  fontSize: isMobile ? 19 : 22,
                                  margin: "0 0 8px",
                                  color: "#ffffff",
                                  lineHeight: 1.28,
                                }}
                              >
                                {item.title}
                              </h3>
                              {item.summary && (
                                <p
                                  style={{
                                    margin: "0 0 12px",
                                    fontSize: isMobile ? 12.5 : 13.5,
                                    color: "rgba(226, 232, 240, 0.85)",
                                    display: "-webkit-box",
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                  }}
                                >
                                  {item.summary}
                                </p>
                              )}
                              <span
                                className="mono"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 5,
                                  fontSize: 11.5,
                                  color: "#93c5fd",
                                }}
                              >
                                <span>Lihat detail proyek</span>
                                <span
                                  className="ms"
                                  style={{ fontSize: 14 }}
                                  aria-hidden="true"
                                >
                                  arrow_outward
                                </span>
                              </span>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>

                    <div
                      aria-hidden="true"
                      style={{
                        marginTop: 18,
                        width: "100%",
                        height: 3,
                        borderRadius: 999,
                        background: isDark
                          ? "rgba(148, 163, 184, 0.18)"
                          : "rgba(15, 23, 42, 0.12)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        ref={projectsBarRef}
                        style={{
                          width: "100%",
                          height: "100%",
                          background: "#3b82f6",
                          transformOrigin: "left center",
                          transform: "scaleX(0.06)",
                          willChange: "transform",
                        }}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>

          <div className="story-bridge" aria-hidden="true">
            <span className="story-bridge-line" />
          </div>

          {/* CHAPTER 05: EXPERIENCE */}
          <section className="s alt story-chapter" id="experience">
            <div className="w">
              <div className="sh">
                <div>
                  <span className="story-eyebrow mono" data-aos="fade-up">
                    Bab 05 · Perjalanan
                  </span>
                  <h2 data-aos="fade-up" data-aos-delay="60">
                    Pendidikan &amp; Pengalaman
                  </h2>
                </div>
                <span
                  className="mono mu"
                  data-aos="fade-up"
                  data-aos-delay="100"
                >
                  Riwayat Pendidikan dan Pengalaman
                </span>
              </div>
              <div className="tl">
                {EXPERIENCE.map((item, idx) => (
                  <div
                    className="c"
                    key={item.period}
                    data-aos={idx % 2 === 0 ? "fade-right" : "fade-left"}
                    data-aos-delay={100 + idx * 70}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 8,
                      }}
                    >
                      <span className="mono" style={{ color: "var(--ac)" }}>
                        {item.period}
                      </span>
                      <span className="mono mu">{item.place}</span>
                    </div>
                    <h4 style={{ fontSize: 20, margin: "8px 0" }}>
                      {item.role}
                    </h4>
                    <p className="mu" style={{ margin: 0, fontSize: 14.5 }}>
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="story-bridge" aria-hidden="true">
            <span className="story-bridge-line" />
          </div>

          {/* CHAPTER 06: CONTACT */}
          <section
            className="s story-chapter"
            id="contact"
            style={{ textAlign: "center" }}
          >
            <div className="w">
              <span
                className="story-eyebrow mono"
                data-aos="fade-up"
                style={{ justifyContent: "center" }}
              >
                Bab 06 · Mari Terhubung
              </span>
              <h2
                data-aos="fade-up"
                data-aos-delay="60"
                style={{
                  fontSize: "clamp(32px, 5vw, 60px)",
                  textTransform: "uppercase",
                }}
              >
                <span className="shiny">Mari Terhubung dan Bekerja Sama.</span>
              </h2>
              <p
                className="mu"
                data-aos="fade-up"
                data-aos-delay="100"
                style={{ margin: "18px auto 34px", maxWidth: 480 }}
              >
                Saya terbuka terhadap kesempatan kerja di bidang Staff IT maupun
                administrasi. Silakan hubungi saya untuk berdiskusi mengenai
                peluang dan kebutuhan perusahaan.
              </p>
              <div className="g4" style={{ textAlign: "left" }}>
                <div className="c" data-aos="fade-up" data-aos-delay="120">
                  <p className="mono mu">Email</p>
                  <p
                    style={{
                      font: '500 15.5px "Space Grotesk"',
                      margin: "8px 0 14px",
                    }}
                  >
                    setiantoahamad02@gmail.com
                  </p>
                  <button
                    type="button"
                    className="btn"
                    aria-label="Salin alamat email"
                    onClick={copyEmail}
                  >
                    <span
                      className="ms"
                      style={{ fontSize: 15 }}
                      aria-hidden="true"
                    >
                      content_copy
                    </span>
                    <span>{copied ? "Tersalin" : "Salin email"}</span>
                  </button>
                </div>
                <div className="c" data-aos="fade-up" data-aos-delay="160">
                  <p className="mono mu">WhatsApp</p>
                  <p
                    style={{
                      font: '500 15.5px "Space Grotesk"',
                      margin: "8px 0 14px",
                    }}
                  >
                    0856-4063-6177
                  </p>
                  <a
                    className="btn"
                    aria-label="Hubungi lewat WhatsApp"
                    href="https://wa.me/6285640636177"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span
                      className="ms"
                      style={{ fontSize: 15 }}
                      aria-hidden="true"
                    >
                      chat
                    </span>
                    <span>Hubungi saya</span>
                  </a>
                </div>
                <a
                  className="c"
                  aria-label="Profil LinkedIn Ahmad Duwi Setianto"
                  data-aos="fade-up"
                  data-aos-delay="200"
                  href="https://www.linkedin.com/in/ahmad-duwi-setianto-47970228b/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <p className="mono mu">LinkedIn</p>
                  <p
                    style={{
                      font: '500 15.5px "Space Grotesk"',
                      margin: "8px 0 0",
                    }}
                  >
                    /in/ahmad-duwi-setianto
                  </p>
                </a>
                <a
                  className="c"
                  aria-label="Profil GitHub Ahmad Duwi Setianto"
                  data-aos="fade-up"
                  data-aos-delay="240"
                  href="https://github.com/AhmadDuwiSetianto"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <p className="mono mu">GitHub</p>
                  <p
                    style={{
                      font: '500 15.5px "Space Grotesk"',
                      margin: "8px 0 0",
                    }}
                  >
                    @ahmadduwi
                  </p>
                </a>
              </div>
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="mono" data-aos="fade-up" data-aos-delay="60">
          <span>© 2026 Ahmad Duwi Setianto</span>
          <a href="#/admin" aria-label="Masuk ke Panel Admin">
            Panel Admin
          </a>
          <a
            href="#/"
            aria-label="Kembali ke bagian atas halaman"
            onClick={(e) => handleSmoothAnchor(e, "#/", 750)}
          >
            Kembali ke atas ↑
          </a>
        </footer>
      </div>
    </>
  );
}