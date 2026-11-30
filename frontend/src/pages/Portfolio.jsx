import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import api from "../api";
import AccordionGallery from "../components/AccordionGallery";
import AnimatedList from "../components/AnimatedList";
import DarkVeil from "../components/DarkVeil";
import Folder from "../components/Folder";
import Navbar from "../components/Navbar";
import "../components/SkillsHorizontal.css";

// LanyardCanvas & SmokeCursor dimuat bertahap setelah background dan teks tampil
const LanyardCanvas = lazy(() => import("../components/LanyardCanvas"));
const SmokeCursor = lazy(() => import("../components/SmokeCursor"));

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

const makeProjectFallback = (title, stack) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#172038"/>
          <stop offset="100%" stop-color="#0b0f1c"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1200" fill="url(#bg)"/>
      <circle cx="450" cy="480" r="140" fill="rgba(59,130,246,0.14)" stroke="#3b82f6" stroke-width="3"/>
      <text x="450" y="495" text-anchor="middle" fill="#60a5fa" font-family="monospace" font-size="34" font-weight="700">&lt;/&gt;</text>
      <text x="450" y="700" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="34" font-weight="600">${title.slice(0, 32)}</text>
      <text x="450" y="755" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="22">${stack}</text>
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

const smoothScrollToY = (targetY, duration = 850) => {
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
  const projectScrollRef = useRef(null);
  const bgRef = useRef(null);

  const [apiSkills, setApiSkills] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeSection, setActiveSection] = useState("#hero");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setTersalin] = useState(false);
  const [themeMode, setThemeMode] = useState(
    () => localStorage.getItem("theme") || "dark",
  );
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 860);
  const [bgReady, setBgReady] = useState(false);
  const [heroTextReady, setHeroTextReady] = useState(false);
  const [mountLanyard, setMountLanyard] = useState(false);
  const [showLanyard, setShowLanyard] = useState(false);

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

  // Urutan masuk bertahap & halus tanpa kedipan saat refresh:
  // 1. (0ms)   Gradien latar + DarkVeil menyatu halus
  // 2. (400ms) Teks Hero muncul perlahan
  // 3. (850ms) LanyardCanvas di-mount & turun halus setelah teks tampil
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 860);
    window.addEventListener("resize", onResize, { passive: true });

    let cancelled = false;
    let started = false;
    let observer = null;
    const timers = [];

    const startSequence = () => {
      if (started || cancelled) return;
      started = true;
      observer?.disconnect();

      setBgReady(true);

      // Mulai muat chunk LanyardCanvas lebih awal agar siap saat gilirannya tampil
      import("../components/LanyardCanvas");

      timers.push(setTimeout(() => setHeroTextReady(true), 400));
      timers.push(setTimeout(() => setMountLanyard(true), 750));
      timers.push(setTimeout(() => setShowLanyard(true), 920));
    };

    const waitForFirstFrames = () => {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          timers.push(setTimeout(startSequence, 120));
        }),
      );
    };

    const container = bgRef.current;
    if (container?.querySelector("canvas")) {
      waitForFirstFrames();
    } else if (container) {
      observer = new MutationObserver(() => {
        if (container.querySelector("canvas")) {
          observer.disconnect();
          waitForFirstFrames();
        }
      });
      observer.observe(container, { childList: true, subtree: true });
    }

    // Fallback maksimal 900ms agar halaman tidak pernah tertahan
    timers.push(setTimeout(startSequence, 900));

    return () => {
      cancelled = true;
      observer?.disconnect();
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Pastikan Three.js di LanyardCanvas menghitung ulang ukuran kanvas penuh saat muncul
  useEffect(() => {
    if (!showLanyard) return;
    const raf = requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });
    const extraTimer = setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
    }, 250);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(extraTimer);
    };
  }, [showLanyard]);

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

  /* Full AOS 2 Arah: Aktif berulang kali baik saat scroll ke bawah maupun dari bawah ke atas */
  useEffect(() => {
    const headerNodes = Array.from(document.querySelectorAll("header, nav"));
    headerNodes.forEach((el) => {
      if (!el.hasAttribute("data-aos")) {
        el.setAttribute("data-aos", "fade-down");
        el.setAttribute("data-aos-delay", "40");
      }
    });

    const aosElements = Array.from(document.querySelectorAll("[data-aos]"));
    if (!aosElements.length) return;

    aosElements.forEach((el) => {
      const delay = Number(el.getAttribute("data-aos-delay") || 0);
      el.style.setProperty("--aos-delay", `${delay}ms`);
    });

    const syncAosVisibility = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      aosElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const isVisible = rect.top < vh * 0.94 && rect.bottom > vh * 0.04;
        if (isVisible) {
          el.classList.add("aos-animate");
        } else {
          el.classList.remove("aos-animate");
        }
      });
    };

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
        threshold: [0, 0.08],
        rootMargin: "-4% 0px -6% 0px",
      },
    );

    aosElements.forEach((el) => observer.observe(el));

    let aosTicking = false;
    const onScrollAos = () => {
      if (!aosTicking) {
        aosTicking = true;
        requestAnimationFrame(() => {
          aosTicking = false;
          syncAosVisibility();
        });
      }
    };

    const initRaf = requestAnimationFrame(syncAosVisibility);
    window.addEventListener("scroll", onScrollAos, { passive: true });
    window.addEventListener("resize", syncAosVisibility, { passive: true });

    return () => {
      cancelAnimationFrame(initRaf);
      observer.disconnect();
      window.removeEventListener("scroll", onScrollAos);
      window.removeEventListener("resize", syncAosVisibility);
    };
  }, [programmingSkills, officeSkills, certificates, projects]);

  /* Scroll progress & active chapter tracking */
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

  const handleSmoothAnchor = (e, selector, duration = 900) => {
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

  const scrollProjectsBy = (dir) => {
    if (!projectScrollRef.current) return;
    const distance = projectScrollRef.current.clientWidth * 0.8;
    projectScrollRef.current.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const folderCertItems = useMemo(
    () =>
      certificates.slice(0, 6).map((cert) => {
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

  // Maksimal 3 proyek sebagai sampel di halaman portofolio
  const accordionProjects = useMemo(
    () =>
      projects.slice(0, 3).map((p) => {
        const stackLabel =
          (p.tags || []).slice(0, 3).join(" / ") || "Proyek Web";
        const rawImg = p.image_url || p.image || p.thumbnail;
        const resolvedImg = resolveAssetUrl(rawImg);
        return {
          id: p.id,
          image: resolvedImg || makeProjectFallback(p.title, stackLabel),
          label: p.title,
          issuer: stackLabel,
          meta: p.summary || p.description,
          link: `#/projects/${p.id}`,
        };
      }),
    [projects],
  );

  const renderSkillRow = (skill, _index, isSelected) => (
    <div className="skill-al-row">
      <div className="skill-al-top">
        <div className="skill-al-title">
          <span className="skill-al-icon-box">
            <span className="ms" style={{ fontSize: 18 }}>
              {skill.icon || "code"}
            </span>
          </span>
          <h4>{skill.name}</h4>
        </div>
        <span className="skill-al-pct mono">{skill.percentage}%</span>
      </div>
      <p className="mu skill-al-desc">{skill.description}</p>
      <div className="bar">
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
      {!isMobile && showLanyard && (
        <Suspense fallback={null}>
          <SmokeCursor />
        </Suspense>
      )}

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

      {/* Indikator Bab Storytelling di Sisi Kanan Layar */}
      <aside className="story-rail mono" aria-label="Story chapters">
        {STORY_CHAPTERS.map((ch) => (
          <a
            key={ch.href}
            href={ch.href}
            className={activeSection === ch.href ? "active" : ""}
            onClick={(e) => handleSmoothAnchor(e, ch.href, 850)}
          >
            <span className="rail-label">{ch.label}</span>
            <i className="rail-dot" />
          </a>
        ))}
      </aside>

      {/* TAHAP 1: BACKGROUND (gradien halus + DarkVeil fade-in tanpa kedipan) */}
      <div className="unified-darkveil-stage">
        <div
          className="unified-darkveil-sticky"
          aria-hidden="true"
          style={{
            background: isDark
              ? "radial-gradient(ellipse at 50% 18%, #1e1b4b 0%, #090d16 72%)"
              : "radial-gradient(ellipse at 50% 18%, #e0e7ff 0%, #f8fafc 72%)",
            transition: "background 0.6s ease",
          }}
        >
          <div
            ref={bgRef}
            style={{
              position: "absolute",
              inset: 0,
              opacity: bgReady ? 1 : 0,
              transition: "opacity 1.1s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <DarkVeil
              color="#4f46e5"
              speed={isMobile ? 0.35 : 0.5}
              scale={1.05}
              flow={1}
              sheen={isMobile ? 0.25 : 0.35}
              glow={isMobile ? 0.3 : 0.42}
              grain={isMobile ? 0 : 0.025}
              quality={isMobile ? 0.32 : 0.55}
              mouseInteraction={!isMobile}
              mouseStrength={1}
              intro={false}
              fade={0}
              opacity={isDark ? 0.95 : 0.45}
              lightMode={!isDark}
            />
          </div>
        </div>

        {/* CHAPTER 00: HERO (TAHAP 2: TEKS MUNCUL -> TAHAP 3: LANYARD TURUN) */}
        <section id="hero" ref={heroRef}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              opacity: showLanyard ? 1 : 0,
              transform: showLanyard
                ? "translate3d(0, 0, 0)"
                : "translate3d(0, -16px, 0)",
              transition:
                "opacity 0.95s cubic-bezier(0.22, 1, 0.36, 1), transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)",
              pointerEvents: showLanyard ? "auto" : "none",
              zIndex: 2,
              willChange: "opacity, transform",
            }}
          >
            {mountLanyard && (
              <Suspense fallback={null}>
                <LanyardCanvas heroRef={heroRef} />
              </Suspense>
            )}
          </div>

          <div
            className="hc"
            style={{
              opacity: heroTextReady ? 1 : 0,
              transform: heroTextReady
                ? "translate3d(0, 0, 0)"
                : "translate3d(0, 14px, 0)",
              transition:
                "opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1), transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)",
              pointerEvents: heroTextReady ? "auto" : "none",
              willChange: "opacity, transform",
            }}
          >
            <div>
              <h1>
                <span style={{ display: "inline-block" }}>
                  Siap mendukung
                </span>{" "}
                <span
                  className="accent-word"
                  style={{ display: "inline-block" }}
                >
                  operasional
                </span>{" "}
                <span style={{ display: "inline-block" }}>
                  IT & administrasi.
                </span>
              </h1>

              <p className="mu hero-desc">
                Halo, saya Ahmad, lulusan Teknologi Informasi yang tertarik
                berkarier sebagai Staff IT maupun staf administrasi. Saya
                memiliki kemampuan dasar komputer dan aplikasi perkantoran,
                teliti dalam menangani dokumen, serta siap mempelajari kebutuhan
                dan prosedur kerja perusahaan.
              </p>

              <div className="hero-cta">
                <a className="btn p" href="#/projects">
                  <span>Lihat Proyek</span>
                  <span className="ms" style={{ fontSize: 17 }}>
                    arrow_forward
                  </span>
                </a>
                <a
                  className="btn"
                  href="#about"
                  onClick={(e) => handleSmoothAnchor(e, "#about", 900)}
                >
                  <span>Tentang Saya</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* BAGIAN PORTOFOLIO */}
        <main className="story-flow">
          {/* CHAPTER 01: ABOUT */}
          <section className="s alt story-chapter" id="about">
            <div className="w">
              <div className="sh">
                <div>
                  <span className="story-eyebrow mono" data-aos="fade-up">
                    Bab 01 · Profil &amp; Tujuan
                  </span>
                  <h2 data-aos="fade-up" data-aos-delay="70">
                    Tentang Saya
                  </h2>
                  <p
                    className="mu story-lead"
                    data-aos="fade-up"
                    data-aos-delay="130"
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
                  data-aos-delay="160"
                >
                  Pekalongan, Jawa Tengah · Indonesia
                </span>
              </div>

              <div
                style={{ display: "flex", flexDirection: "column", gap: 18 }}
              >
                <div className="c" data-aos="fade-up" data-aos-delay="180">
                  <p
                    className="mono mu"
                    data-aos="fade-up"
                    data-aos-delay="210"
                  >
                    Prinsip Kerja
                  </p>
                  <h3
                    data-aos="fade-up"
                    data-aos-delay="250"
                    style={{
                      fontSize: "clamp(22px, 2.6vw, 30px)",
                      margin: "12px 0 16px",
                    }}
                  >
                    “Bekerja dengan teliti, berpikir terstruktur, dan terus
                    belajar.”
                  </h3>
                  <p
                    className="mu"
                    data-aos="fade-up"
                    data-aos-delay="290"
                    style={{ margin: 0 }}
                  >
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
                  <div className="c" data-aos="fade-right" data-aos-delay="310">
                    <p
                      className="mono mu"
                      data-aos="fade-up"
                      data-aos-delay="340"
                    >
                      Komitmen
                    </p>
                    <div
                      className="num"
                      data-aos="fade-up"
                      data-aos-delay="370"
                    >
                      100%
                    </div>
                    <p
                      className="mu"
                      data-aos="fade-up"
                      data-aos-delay="400"
                      style={{ margin: 0, fontSize: 13.5 }}
                    >
                      Ketelitian, tanggung jawab, dan kemauan belajar.
                    </p>
                  </div>
                  <div className="c" data-aos="fade-left" data-aos-delay="350">
                    <p
                      className="mono mu"
                      data-aos="fade-up"
                      data-aos-delay="380"
                    >
                      Pengembangan
                    </p>
                    <div
                      className="num"
                      data-aos="fade-up"
                      data-aos-delay="410"
                    >
                      IT
                    </div>
                    <p
                      className="mu"
                      data-aos="fade-up"
                      data-aos-delay="440"
                      style={{ margin: 0, fontSize: 13.5 }}
                    >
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

          {/* CHAPTER 02: SKILLS DENGAN REACT BITS <AnimatedList /> */}
          <section className="s story-chapter" id="skills">
            <div className="w">
              <div className="sh">
                <div>
                  <span className="story-eyebrow mono" data-aos="fade-up">
                    Bab 02 · Keahlian
                  </span>
                  <h2 data-aos="fade-up" data-aos-delay="70">
                    Keahlian
                  </h2>
                  <p
                    className="mu story-lead"
                    data-aos="fade-up"
                    data-aos-delay="130"
                  >
                    Kemampuan dasar teknologi informasi dan administrasi yang
                    dapat mendukung pekerjaan teknis maupun kegiatan operasional
                    kantor.
                  </p>
                </div>
                <span
                  className="mono mu"
                  data-aos="fade-up"
                  data-aos-delay="160"
                >
                  Teknologi Informasi &amp; Administrasi
                </span>
              </div>

              <div className="skills-2col">
                <div
                  className="skills-col"
                  data-aos="fade-right"
                  data-aos-delay="180"
                >
                  <div className="skills-col-header">
                    <h3 data-aos="fade-up" data-aos-delay="210">
                      Dasar IT &amp; Komputer
                    </h3>
                    <span
                      className="skills-col-badge mono"
                      data-aos="fade-up"
                      data-aos-delay="240"
                    >
                      01 · {programmingSkills.length} Keahlian
                    </span>
                  </div>

                  <AnimatedList
                    items={programmingSkills}
                    renderItem={renderSkillRow}
                    animation="pop"
                    animateOnce={false}
                    stagger={0.05}
                    theme={themeMode}
                    accentColor={isDark ? "#3b82f6" : "#2563eb"}
                    width="100%"
                    maxHeight={isMobile ? 350 : 430}
                    radius={14}
                    gap={10}
                    showGradients={true}
                    fadeSize={44}
                  />

                  <div
                    className="skills-col-hint mono mu"
                    data-aos="fade-up"
                    data-aos-delay="280"
                  >
                    <span>
                      Arahkan kursor, gulir, atau gunakan tombol panah ↑↓
                    </span>
                    <span>↕</span>
                  </div>
                </div>

                <div
                  className="skills-col"
                  data-aos="fade-left"
                  data-aos-delay="220"
                >
                  <div className="skills-col-header">
                    <h3 data-aos="fade-up" data-aos-delay="250">
                      Administrasi Perkantoran
                    </h3>
                    <span
                      className="skills-col-badge mono"
                      data-aos="fade-up"
                      data-aos-delay="280"
                    >
                      02 · {officeSkills.length} Keahlian
                    </span>
                  </div>

                  <AnimatedList
                    items={officeSkills}
                    renderItem={renderSkillRow}
                    animation="pop"
                    animateOnce={false}
                    stagger={0.05}
                    theme={themeMode}
                    accentColor={isDark ? "#3b82f6" : "#2563eb"}
                    width="100%"
                    maxHeight={isMobile ? 350 : 430}
                    radius={14}
                    gap={10}
                    showGradients={true}
                    fadeSize={44}
                  />

                  <div
                    className="skills-col-hint mono mu"
                    data-aos="fade-up"
                    data-aos-delay="320"
                  >
                    <span>
                      Arahkan kursor, gulir, atau gunakan tombol panah ↑↓
                    </span>
                    <span>↕</span>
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
                    data-aos-delay="70"
                    style={{ fontSize: isMobile ? 22 : undefined, margin: 0 }}
                  >
                    Sertifikat &amp; Pelatihan
                  </h2>
                  <span
                    className="mono mu"
                    data-aos="fade-up"
                    data-aos-delay="120"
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
                  data-aos="fade-left"
                  data-aos-delay="150"
                  style={{
                    flexShrink: 0,
                    whiteSpace: "nowrap",
                    padding: isMobile ? "7px 10px" : undefined,
                    fontSize: isMobile ? 11 : undefined,
                  }}
                >
                  <span>Semua ({certificates.length})</span>
                  <span className="ms" style={{ fontSize: isMobile ? 13 : 15 }}>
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
                    data-aos-delay="170"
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
                      data-aos="fade-up"
                      data-aos-delay="220"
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
                        className="c cert-horizontal-card"
                        data-aos="fade-up"
                        data-aos-delay={180 + i * 70}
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

          {/* CHAPTER 04: PROJECTS (MAKSIMAL 3 SAMPEL + BISA DIGESER KIRI/KANAN) */}
          <section className="s story-chapter" id="projects">
            <div className="w">
              <div className="sh">
                <div>
                  <span className="story-eyebrow mono" data-aos="fade-up">
                    Bab 04 · Karya Terpilih (Sampel)
                  </span>
                  <h2 data-aos="fade-up" data-aos-delay="70">
                    Proyek Pilihan
                  </h2>
                  <span
                    className="mono mu"
                    data-aos="fade-up"
                    data-aos-delay="120"
                  >
                    {isMobile
                      ? "Geser ke kiri atau kanan · Ketuk kartu untuk detail"
                      : "Arahkan kursor untuk memperluas · Klik untuk melihat detail proyek"}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {accordionProjects.length > 1 && (
                    <div className="project-swipe-controls">
                      <button
                        type="button"
                        className="btn sm"
                        aria-label="Geser proyek ke kiri"
                        onClick={() => scrollProjectsBy("left")}
                      >
                        <span className="ms" style={{ fontSize: 16 }}>
                          chevron_left
                        </span>
                      </button>
                      <button
                        type="button"
                        className="btn sm"
                        aria-label="Geser proyek ke kanan"
                        onClick={() => scrollProjectsBy("right")}
                      >
                        <span className="ms" style={{ fontSize: 16 }}>
                          chevron_right
                        </span>
                      </button>
                    </div>
                  )}
                  <a
                    className="btn sm"
                    href="#/projects"
                    data-aos="fade-left"
                    data-aos-delay="150"
                  >
                    <span>Semua proyek ({projects.length})</span>
                    <span className="ms" style={{ fontSize: 15 }}>
                      arrow_forward
                    </span>
                  </a>
                </div>
              </div>

              {accordionProjects.length === 0 ? (
                <p className="mu" data-aos="fade-up">
                  Belum ada project yang ditambahkan.
                </p>
              ) : (
                <div
                  id="projects-gallery-wrap"
                  ref={projectScrollRef}
                  className="projects-swipe-container"
                  data-aos="zoom-in"
                  data-aos-delay="180"
                >
                  <div className="projects-swipe-inner">
                    <AccordionGallery
                      items={accordionProjects}
                      defaultIndex={Math.min(1, accordionProjects.length - 1)}
                      expandRatio={0.52}
                      trigger={isMobile ? "click" : "hover"}
                      onItemClick={(item) => {
                        window.location.hash = `#/projects/${item.id}`;
                      }}
                    />
                  </div>
                </div>
              )}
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
                  <h2 data-aos="fade-up" data-aos-delay="70">
                    Pendidikan &amp; Pengalaman
                  </h2>
                </div>
                <span
                  className="mono mu"
                  data-aos="fade-up"
                  data-aos-delay="120"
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
                    data-aos-delay={140 + idx * 95}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 8,
                      }}
                    >
                      <span
                        className="mono"
                        data-aos="fade-up"
                        data-aos-delay={170 + idx * 95}
                        style={{ color: "var(--ac)" }}
                      >
                        {item.period}
                      </span>
                      <span
                        className="mono mu"
                        data-aos="fade-up"
                        data-aos-delay={190 + idx * 95}
                      >
                        {item.place}
                      </span>
                    </div>
                    <h4
                      data-aos="fade-up"
                      data-aos-delay={210 + idx * 95}
                      style={{ fontSize: 20, margin: "8px 0" }}
                    >
                      {item.role}
                    </h4>
                    <p
                      className="mu"
                      data-aos="fade-up"
                      data-aos-delay={240 + idx * 95}
                      style={{ margin: 0, fontSize: 14.5 }}
                    >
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

          {/* CHAPTER 06: CONTACT (EPILOGUE) */}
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
                data-aos-delay="80"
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
                data-aos-delay="140"
                style={{ margin: "18px auto 34px", maxWidth: 480 }}
              >
                Saya terbuka terhadap kesempatan kerja di bidang Staff IT maupun
                administrasi. Silakan hubungi saya untuk berdiskusi mengenai
                peluang dan kebutuhan perusahaan.
              </p>
              <div className="g4" style={{ textAlign: "left" }}>
                <div className="c" data-aos="fade-up" data-aos-delay="180">
                  <p
                    className="mono mu"
                    data-aos="fade-up"
                    data-aos-delay="210"
                  >
                    Email
                  </p>
                  <p
                    data-aos="fade-up"
                    data-aos-delay="240"
                    style={{
                      font: '500 15.5px "Space Grotesk"',
                      margin: "8px 0 14px",
                    }}
                  >
                    setiantoahamad02@gmail.com
                  </p>
                  <button
                    className="btn"
                    data-aos="fade-up"
                    data-aos-delay="270"
                    onClick={copyEmail}
                  >
                    <span className="ms" style={{ fontSize: 15 }}>
                      content_copy
                    </span>
                    <span>{copied ? "Tersalin" : "Salin email"}</span>
                  </button>
                </div>
                <div className="c" data-aos="fade-up" data-aos-delay="240">
                  <p
                    className="mono mu"
                    data-aos="fade-up"
                    data-aos-delay="270"
                  >
                    WhatsApp
                  </p>
                  <p
                    data-aos="fade-up"
                    data-aos-delay="300"
                    style={{
                      font: '500 15.5px "Space Grotesk"',
                      margin: "8px 0 14px",
                    }}
                  >
                    0856-4063-6177
                  </p>
                  <a
                    className="btn"
                    data-aos="fade-up"
                    data-aos-delay="330"
                    href="https://wa.me/6285640636177"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="ms" style={{ fontSize: 15 }}>
                      chat
                    </span>
                    <span>Hubungi saya</span>
                  </a>
                </div>
                <a
                  className="c"
                  data-aos="fade-up"
                  data-aos-delay="300"
                  href="https://www.linkedin.com/in/ahmad-duwi-setianto-47970228b/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <p
                    className="mono mu"
                    data-aos="fade-up"
                    data-aos-delay="330"
                  >
                    LinkedIn
                  </p>
                  <p
                    data-aos="fade-up"
                    data-aos-delay="360"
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
                  data-aos="fade-up"
                  data-aos-delay="360"
                  href="https://github.com/AhmadDuwiSetianto"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <p
                    className="mono mu"
                    data-aos="fade-up"
                    data-aos-delay="390"
                  >
                    GitHub
                  </p>
                  <p
                    data-aos="fade-up"
                    data-aos-delay="420"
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
        <footer className="mono" data-aos="fade-up" data-aos-delay="80">
          <span data-aos="fade-up" data-aos-delay="140">
            © 2026 Ahmad Duwi Setianto
          </span>
          <a href="#/admin" data-aos="fade-up" data-aos-delay="200">
            Panel Admin
          </a>
          <a
            href="#/"
            data-aos="fade-up"
            data-aos-delay="260"
            onClick={(e) => handleSmoothAnchor(e, "#/", 950)}
          >
            Kembali ke atas ↑
          </a>
        </footer>
      </div>
    </>
  );
}