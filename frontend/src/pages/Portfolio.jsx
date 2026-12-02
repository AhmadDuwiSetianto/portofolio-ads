import { useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import api from "../api";
import ConcaveCarousel from "../components/ConcaveCarousel";
import DarkVeil from "../components/DarkVeil";
import LanyardCanvas from "../components/LanyardCanvas";
import Navbar from "../components/Navbar";
import SmokeCursor from "../components/SmokeCursor";
import "../electric-cloud-theme.css";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "https://portofolio-ads-api.wasmer.app/api"
).replace(/\/api\/?$/, "");

const resolveAssetUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:"))
    return trimmed;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(trimmed)) {
    return trimmed.replace(
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i,
      API_ORIGIN,
    );
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith("public/")
    ? `/storage/${trimmed.replace(/^public\//, "")}`
    : trimmed.startsWith("storage/")
      ? `/${trimmed}`
      : trimmed.startsWith("/")
        ? trimmed
        : `/storage/${trimmed}`;
  return `${API_ORIGIN}${normalizedPath}`;
};

const extractMediaUrl = (record, extraKeys = []) => {
  if (!record || typeof record !== "object") return "";
  const keys = [
    ...extraKeys,
    "image_path",
    "image_url",
    "image",
    "thumbnail",
    "thumbnail_url",
    "cover_url",
    "cover",
    "banner_url",
    "banner",
    "screenshot_url",
    "screenshot",
    "photo_url",
    "photo",
    "file_url",
    "file_path",
    "url",
  ];

  for (const key of keys) {
    const val = record[key];
    if (typeof val === "string" && val.trim()) {
      const resolved = resolveAssetUrl(val);
      if (resolved && !resolved.includes("/storage/http")) return resolved;
    } else if (val && typeof val === "object") {
      const nested = extractMediaUrl(val);
      if (nested) return nested;
    }
  }

  if (Array.isArray(record.images) && record.images.length > 0) {
    return extractMediaUrl(
      typeof record.images[0] === "string"
        ? { url: record.images[0] }
        : record.images[0],
    );
  }

  return "";
};

const isImagePathLike = (val) => {
  if (!val || typeof val !== "string") return false;
  const s = val.trim();
  if (!s) return false;
  return (
    s.startsWith("data:image/") ||
    s.startsWith("blob:") ||
    s.startsWith("http://") ||
    s.startsWith("https://") ||
    s.startsWith("/") ||
    s.startsWith("storage/") ||
    s.startsWith("public/") ||
    /\.(png|jpe?g|webp|svg|gif|ico)(\?.*)?$/i.test(s)
  );
};

const resolveSkillLogoUrl = (skill) => {
  const fromMediaFields = extractMediaUrl(skill, [
    "logo_url",
    "logo_path",
    "logo",
    "icon_url",
    "icon_path",
  ]);
  if (fromMediaFields) return fromMediaFields;

  if (isImagePathLike(skill?.icon)) {
    return resolveAssetUrl(skill.icon);
  }
  return "";
};

const DEFAULT_PROGRAMMING_SKILLS = [
  {
    id: "prog-web-app",
    name: "Pengembangan Aplikasi Web",
    category: "programming",
    icon: "web",
    description:
      "Perancangan dan pembangunan sistem informasi berbasis web untuk mendukung pencatatan serta pengelolaan data operasional.",
    percentage: 80,
  },
  {
    id: "prog-frontend",
    name: "HTML, CSS, JavaScript",
    category: "programming",
    icon: "terminal",
    description:
      "Penyusunan antarmuka halaman web yang rapi, responsif, dan mudah digunakan di berbagai perangkat.",
    percentage: 78,
  },
  {
    id: "prog-backend",
    name: "PHP, Laravel, MySQL",
    category: "programming",
    icon: "storage",
    description:
      "Pengelolaan alur aplikasi, autentikasi pengguna, serta struktur basis data untuk sistem administrasi.",
    percentage: 80,
  },
  {
    id: "prog-qa",
    name: "Pengujian Fungsional Aplikasi",
    category: "programming",
    icon: "bug_report",
    description:
      "Pemeriksaan kesesuaian fitur, pencatatan kendala sistem, dan verifikasi kelayakan aplikasi sebelum digunakan.",
    percentage: 78,
  },
  {
    id: "prog-operating-system",
    name: "Pengelolaan Perangkat dan Sistem Operasi",
    category: "programming",
    icon: "computer",
    description:
      "Instalasi perangkat lunak kerja, pengaturan sistem operasi Windows, serta pemeliharaan perangkat operasional harian.",
    percentage: 80,
  },
];

const ADMIN_OFFICE_SKILLS = [
  {
    id: "office-word",
    name: "Microsoft Word",
    category: "office",
    icon: "description",
    description:
      "Penyusunan surat resmi, laporan kegiatan, notulensi, dan perapian format dokumen perkantoran.",
    percentage: 86,
  },
  {
    id: "office-excel",
    name: "Microsoft Excel",
    category: "office",
    icon: "table_chart",
    description:
      "Penginputan data, penggunaan rumus pengolahan tabel, penyaringan informasi, dan pembuatan laporan rekap.",
    percentage: 85,
  },
  {
    id: "office-data-recap",
    name: "Pengolahan dan Rekapitulasi Data",
    category: "office",
    icon: "analytics",
    description:
      "Pengecekan ketepatan data, pengelompokan informasi, dan penyusunan ringkasan laporan secara berkala.",
    percentage: 85,
  },
  {
    id: "office-document-drafting",
    name: "Penyusunan Dokumen",
    category: "office",
    icon: "edit_document",
    description:
      "Pembuatan dokumen administrasi, panduan operasional, dan kelengkapan berkas sesuai standar kerja.",
    percentage: 85,
  },
  {
    id: "office-archiving",
    name: "Pengarsipan Dokumen",
    category: "office",
    icon: "folder_managed",
    description:
      "Penataan, penamaan, dan pengelompokan arsip fisik maupun digital agar mudah ditelusuri kembali.",
    percentage: 86,
  },
  {
    id: "office-administration",
    name: "Administrasi dan Pencatatan",
    category: "office",
    icon: "assignment",
    description:
      "Pencatatan aktivitas operasional, verifikasi kelengkapan berkas, serta pemantauan alur dokumen masuk dan keluar.",
    percentage: 85,
  },
];

const EXPERIENCE = [
  {
    period: "2022 — 2026",
    role: "S1 Teknologi Informasi",
    place: "ITSNU Pekalongan · IPK 3,66",
    desc: "Menempuh pendidikan di bidang teknologi informasi dengan fokus pada sistem informasi, pengelolaan data, pengembangan aplikasi web, serta penerapan teknologi untuk mendukung proses kerja.",
  },
  {
    period: "Magang",
    role: "Web & UI Developer Intern",
    place: "Creatifa Multimedia",
    desc: "Berkontribusi dalam pengembangan antarmuka web pengelolaan data pelanggan, penyesuaian tampilan halaman, serta dokumentasi kebutuhan fitur bersama tim.",
  },
  {
    period: "Sertifikasi",
    role: "Junior Web Developer & Graphic Designer",
    place: "LSP TIK & BBPVP Semarang",
    desc: "Mengikuti pelatihan vokasi dan uji kompetensi di bidang pemrograman web terstruktur, pengelolaan basis data, serta penyusunan materi visual komunikasi.",
  },
];

const STORY_CHAPTERS = [
  { href: "#hero", label: "Beranda" },
  { href: "#about", label: "Tentang" },
  { href: "#skills", label: "Keahlian" },
  { href: "#certificates", label: "Sertifikasi" },
  { href: "#projects", label: "Proyek" },
  { href: "#experience", label: "Pengalaman" },
  { href: "#contact", label: "Kontak" },
];

const detectSkillCategory = (skill) => {
  if (skill.category === "office" || skill.category === "programming") {
    return skill.category;
  }
  const text = `${skill.name || ""} ${skill.description || ""}`.toLowerCase();
  if (
    /(word|excel|office|admin|arsip|archiv|data entry|administrasi|dokumen|rekap)/.test(
      text,
    )
  ) {
    return "office";
  }
  return "programming";
};

const upsertMeta = (attrName, attrValue, content) => {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

export default function Portfolio({ currentRoute }) {
  const heroRef = useRef(null);
  const lenisRef = useRef(null);

  const [apiSkills, setApiSkills] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("#hero");
  const [copied, setTersalin] = useState(false);

  const [themeMode, setThemeMode] = useState("dark");
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 860);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("theme", "dark");
  }, [themeMode]);

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    mass: 0.25,
  });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroTextY = useTransform(heroScrollProgress, [0, 1], [0, -64]);
  const heroTextOpacity = useTransform(heroScrollProgress, [0, 0.85], [1, 0.2]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const title = "Ahmad Duwi Setianto — Portofolio IT & Administrasi";
    const description =
      "Portofolio Ahmad Duwi Setianto, lulusan S1 Teknologi Informasi ITSNU Pekalongan (IPK 3,66) dengan pengalaman dalam pengembangan aplikasi web, pengelolaan dokumen, pengolahan data, dan administrasi.";
    const canonicalUrl = "https://ahmad-duwi-setianto.vercel.app/";

    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", "index, follow");
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:url", canonicalUrl);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);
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
    let active = true;
    Promise.allSettled([
      api.get("/skills"),
      api.get("/certificates"),
      api.get("/projects"),
    ]).then(([skillsRes, certsRes, projectsRes]) => {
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
      setProjectsLoading(false);
    });
    return () => {
      active = false;
    };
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
      const delay = Math.min(
        Number(el.getAttribute("data-aos-delay") || 0),
        320,
      );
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

    const updateActiveChapter = () => {
      ticking = false;
      const y = window.scrollY;
      const vh = window.innerHeight;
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
        requestAnimationFrame(updateActiveChapter);
      }
    };

    measureOffsets();
    updateActiveChapter();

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

  const handleSmoothAnchor = (e, selector, duration = 1.1) => {
    e.preventDefault();
    const lenis = lenisRef.current;

    if (selector === "#/" || selector === "#hero") {
      if (lenis) {
        lenis.scrollTo(0, { duration });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const target = document.querySelector(selector);
    if (target) {
      if (lenis) {
        lenis.scrollTo(target, { offset: -24, duration });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY - 24;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText("setiantoahamad02@gmail.com");
    setTersalin(true);
    setTimeout(() => setTersalin(false), 2200);
  };

  const concaveCertItems = useMemo(
    () =>
      certificates.map((cert) => ({
        id: cert.id,
        title: cert.title,
        issuer: cert.issuer,
        issued_date: cert.issued_date || "",
        image: extractMediaUrl(cert) || undefined,
      })),
    [certificates],
  );

  const projectCards = useMemo(
    () =>
      projects.map((p, idx) => {
        const tags = Array.isArray(p.tags)
          ? p.tags
          : typeof p.tags === "string"
            ? p.tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
            : [];
        const normalizedTags =
          tags.length > 0 ? tags : ["Laravel", "MySQL", "Aplikasi Web"];
        const image = extractMediaUrl(p);
        return {
          id: p.id ?? idx,
          image,
          alt: p.title || "Proyek Web",
          title: p.title || "Proyek Sistem Web",
          category: p.category || "Aplikasi Web",
          primaryTech: normalizedTags[0] || "Laravel",
          tags: normalizedTags,
          description:
            p.description ||
            p.summary ||
            "Aplikasi berbasis web yang dikembangkan untuk mendukung pencatatan, pengelolaan data, dan kebutuhan operasional.",
        };
      }),
    [projects],
  );

  const renderSkillCard = (skill, fallbackIcon) => {
    const logoUrl = resolveSkillLogoUrl(skill);

    return (
      <article className="skill-clean-card" key={skill.id}>
        <div className="skill-clean-inner-top">
          <div className="skill-clean-top">
            {logoUrl ? (
              <span className="skill-logo-bare" aria-hidden="true">
                <img
                  src={logoUrl}
                  alt={`Logo ${skill.name}`}
                  className="skill-logo-img"
                  loading="lazy"
                />
              </span>
            ) : (
              <span className="skill-clean-icon" aria-hidden="true">
                <span className="ms" style={{ fontSize: 18 }}>
                  {skill.icon || fallbackIcon}
                </span>
              </span>
            )}
          </div>

          <div className="skill-clean-body">
            <h4>{skill.name}</h4>
            <p className="mu">{skill.description}</p>
          </div>
        </div>
      </article>
    );
  };

  return (
    <>
      <style>{`
        /* =========================================================
           HERO: HAPUS CARD/KOTAK PEMBUNGKUS AGAR MENYATU (DESKTOP & MOBILE)
           ========================================================= */
        #hero,
        .hero-isolated,
        .hero-isolated .hc,
        .hero-isolated .hc > div {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
        }
        .hero-isolated::before,
        .hero-isolated::after,
        .hero-isolated .hc::before,
        .hero-isolated .hc::after {
          display: none !important;
          content: none !important;
        }
        @media (max-width: 860px) {
          .hero-isolated {
            padding-left: 0 !important;
            padding-right: 0 !important;
            margin-left: 0 !important;
            margin-right: 0 !important;
          }
          .hero-isolated .hc {
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 20px !important;
            margin: 0 !important;
          }
        }

        /* =========================================================
           TOMBOL HERO CAPSULE SEJAJAR KANAN-KIRI
           ========================================================= */
        .hero-cta {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          justify-content: flex-start !important;
          gap: 12px !important;
        }
        .hero-cta .btn {
          border-radius: 999px !important;
          width: auto !important;
          flex: 0 1 auto !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          white-space: nowrap !important;
        }
        @media (max-width: 640px) {
          .hero-cta {
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            gap: 10px !important;
          }
          .hero-cta .btn {
            border-radius: 999px !important;
            width: auto !important;
            flex: 0 1 auto !important;
            padding: 0 16px !important;
            height: 38px !important;
            font-size: 12.5px !important;
            white-space: nowrap !important;
          }
        }

        /* =========================================================
           SAMBUNGAN ANTAR-SECTION TANPA PEMISAH
           ========================================================= */
        .story-flow,
        .story-chapter,
        .sec-about,
        .sec-skills,
        .sec-certs,
        .sec-projects,
        .sec-experience,
        .sec-contact,
        .footer-isolated {
          border-top: none !important;
          border-bottom: none !important;
          box-shadow: none !important;
        }
        .story-flow,
        .sec-about,
        .sec-skills,
        .sec-certs,
        .sec-projects,
        .sec-experience,
        .sec-contact {
          background: transparent !important;
        }
        .sec-about::before,
        .sec-about::after,
        .sec-skills::before,
        .sec-skills::after,
        .sec-certs::before,
        .sec-certs::after,
        .sec-projects::before,
        .sec-projects::after,
        .sec-experience::before,
        .sec-experience::after,
        .sec-contact::before,
        .sec-contact::after {
          display: none !important;
        }

        /* =========================================================
           AMBIENT GRADIEN KANAN & KIRI (CENTER VERTIKAL & MENYAMBUNG)
           ========================================================= */
        .section-ambient-wrap {
          position: relative;
          overflow: visible !important;
        }
        .section-ambient-orb {
          position: absolute;
          top: 50%;
          pointer-events: none;
          border-radius: 9999px;
          filter: blur(115px);
          z-index: 0;
          will-change: transform, opacity;
        }
        .section-ambient-orb-left {
          width: 460px;
          height: 460px;
          left: 16%;
          background: radial-gradient(
            circle,
            rgba(132, 204, 22, 0.25) 0%,
            rgba(198, 248, 6, 0.1) 44%,
            transparent 74%
          );
          animation: sectionOrbLeftPulse 13s ease-in-out infinite alternate;
        }
        .section-ambient-orb-right {
          width: 460px;
          height: 460px;
          right: 12%;
          background: radial-gradient(
            circle,
            rgba(132, 204, 22, 0.2) 0%,
            rgba(16, 185, 129, 0.1) 46%,
            transparent 75%
          );
          animation: sectionOrbRightPulse 15s ease-in-out infinite alternate;
        }
        .section-ambient-sheen {
          position: absolute;
          top: -150px;
          bottom: -150px;
          left: 0;
          right: 0;
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(
            ellipse 78% 58% at 50% 50%,
            rgba(132, 204, 22, 0.065) 0%,
            rgba(16, 185, 129, 0.025) 48%,
            transparent 82%
          );
          animation: sectionSheenPulse 11s ease-in-out infinite alternate;
        }
        @keyframes sectionOrbLeftPulse {
          0% {
            transform: translate3d(-50%, -50%, 0) scale(0.95);
            opacity: 0.76;
          }
          50% {
            transform: translate3d(calc(-50% + 14px), calc(-50% - 10px), 0) scale(1.06);
            opacity: 1;
          }
          100% {
            transform: translate3d(calc(-50% - 10px), calc(-50% + 12px), 0) scale(0.98);
            opacity: 0.8;
          }
        }
        @keyframes sectionOrbRightPulse {
          0% {
            transform: translate3d(50%, -50%, 0) scale(1);
            opacity: 0.7;
          }
          50% {
            transform: translate3d(calc(50% - 16px), calc(-50% + 12px), 0) scale(1.07);
            opacity: 0.94;
          }
          100% {
            transform: translate3d(calc(50% + 10px), calc(-50% - 10px), 0) scale(0.96);
            opacity: 0.74;
          }
        }
        @keyframes sectionSheenPulse {
          0% {
            opacity: 0.65;
          }
          100% {
            opacity: 1;
          }
        }
        @media (max-width: 860px) {
          .section-ambient-orb-left {
            width: 300px;
            height: 300px;
            top: 34%;
            left: 50%;
            filter: blur(85px);
          }
          .section-ambient-orb-right {
            width: 300px;
            height: 300px;
            top: 72%;
            right: 50%;
            filter: blur(90px);
          }
        }

        /* =========================================================
           SKILLS SECTION: 2 GRUP BERJEJER + CARD TINGGI SAMA PERSIS + LOGO IMAGE
           ========================================================= */
        .skills-split-columns {
          display: grid !important;
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          gap: 20px !important;
          align-items: stretch !important;
        }
        .skills-split-columns .skills-group-block {
          min-width: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 14px !important;
        }
        .skills-split-columns .skills-group-head {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 10px !important;
          min-height: 32px !important;
          flex-wrap: nowrap !important;
        }
        .skills-split-columns .skills-group-head h3 {
          font-size: 16px !important;
          margin: 0 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        .skills-scroll-hint {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11.5px;
          color: rgba(203, 213, 225, 0.72);
          white-space: nowrap;
        }
        .skills-h-scroll {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: stretch !important;
          gap: 12px !important;
          overflow-x: auto !important;
          overflow-y: hidden !important;
          scroll-behavior: smooth !important;
          scroll-snap-type: x mandatory !important;
          -webkit-overflow-scrolling: touch !important;
          padding-bottom: 10px !important;
          scrollbar-width: thin !important;
          scrollbar-color: rgba(132, 204, 22, 0.45) rgba(255, 255, 255, 0.05) !important;
        }
        .skills-h-scroll::-webkit-scrollbar {
          height: 5px;
        }
        .skills-h-scroll::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 999px;
        }
        .skills-h-scroll::-webkit-scrollbar-thumb {
          background: rgba(132, 204, 22, 0.45);
          border-radius: 999px;
        }
        .skills-h-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(198, 248, 6, 0.75);
        }
        /* Ukuran Card Seragam & Presisi Kiri-Kanan */
        .skills-h-scroll .skill-clean-card {
          flex: 0 0 calc(50% - 6px) !important;
          min-width: calc(50% - 6px) !important;
          max-width: calc(50% - 6px) !important;
          height: 215px !important;
          min-height: 215px !important;
          max-height: 215px !important;
          box-sizing: border-box !important;
          scroll-snap-align: start !important;
          padding: 16px !important;
          border-radius: 16px !important;
          background: rgba(13, 17, 23, 0.72) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          box-shadow: 0 10px 26px -14px rgba(0, 0, 0, 0.65) !important;
          backdrop-filter: blur(12px) !important;
          -webkit-backdrop-filter: blur(12px) !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: flex-start !important;
          transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease !important;
        }
        .skills-h-scroll .skill-clean-card:hover {
          transform: translateY(-2px) !important;
          border-color: rgba(198, 248, 6, 0.35) !important;
          background: rgba(17, 23, 31, 0.85) !important;
        }
        .skills-h-scroll .skill-clean-inner-top {
          display: flex;
          flex-direction: column;
          min-height: 0;
          overflow: hidden;
        }
        .skills-h-scroll .skill-clean-top {
          display: flex !important;
          align-items: center !important;
          justify-content: flex-start !important;
          margin-bottom: 12px !important;
          flex-shrink: 0 !important;
        }
        .skills-h-scroll .skill-clean-icon {
          width: 38px !important;
          height: 38px !important;
          border-radius: 10px !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          overflow: hidden !important;
          padding: 6px !important;
          background: rgba(132, 204, 22, 0.12) !important;
          border: 1px solid rgba(132, 204, 22, 0.22) !important;
        }
        .skill-logo-bare {
          width: 46px !important;
          height: 46px !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        .skill-logo-img {
          width: 46px !important;
          height: 46px !important;
          max-width: 46px !important;
          max-height: 46px !important;
          object-fit: contain !important;
          display: block !important;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          border-radius: 0 !important;
        }
        .skill-clean-meter,
        .skill-clean-pct {
          display: none !important;
        }
        .skills-h-scroll .skill-clean-body h4 {
          font-size: 14px !important;
          font-weight: 600 !important;
          line-height: 1.32 !important;
          margin: 0 0 6px 0 !important;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .skills-h-scroll .skill-clean-body p {
          font-size: 12px !important;
          line-height: 1.5 !important;
          margin: 0 !important;
          display: -webkit-box;
          -webkit-line-clamp: 4;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        @media (max-width: 1024px) {
          .skills-split-columns {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
        }
        @media (max-width: 540px) {
          .skills-split-columns .skills-group-head h3 {
            font-size: 14.5px !important;
          }
          .skills-h-scroll .skill-clean-card {
            flex: 0 0 calc(50% - 5px) !important;
            min-width: calc(50% - 5px) !important;
            max-width: calc(50% - 5px) !important;
            height: 205px !important;
            min-height: 205px !important;
            max-height: 205px !important;
            padding: 13px !important;
          }
          .skills-h-scroll .skill-clean-body h4 {
            font-size: 13px !important;
          }
          .skills-h-scroll .skill-clean-body p {
            font-size: 11.5px !important;
            -webkit-line-clamp: 3;
          }
        }

        /* =========================================================
           PORTOFOLIO & RIWAYAT: CLEAN PROFESIONAL TANPA GARIS LINE BAWAH
           ========================================================= */
        .project-pro-bar,
        .exp-pro-bar,
        .exp-pro-footer {
          display: none !important;
        }
        .project-pro-card {
          border-radius: 18px !important;
          background: rgba(13, 17, 23, 0.72) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          box-shadow: 0 14px 34px -16px rgba(0, 0, 0, 0.72) !important;
          backdrop-filter: blur(12px) !important;
          -webkit-backdrop-filter: blur(12px) !important;
          overflow: hidden !important;
          transition: transform 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease !important;
        }
        .project-pro-card:hover {
          transform: translateY(-4px) !important;
          border-color: rgba(198, 248, 6, 0.35) !important;
          box-shadow: 0 20px 40px -16px rgba(132, 204, 22, 0.16) !important;
        }
        .project-pro-body {
          padding: 18px 20px 20px !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          gap: 16px !important;
        }
        .project-pro-footer {
          border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
          padding-top: 12px !important;
          margin-top: 0 !important;
        }
        .project-pro-status-row {
          margin-bottom: 0 !important;
        }

        .exp-pro-card {
          border-radius: 18px !important;
          background: rgba(13, 17, 23, 0.72) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          box-shadow: 0 14px 34px -16px rgba(0, 0, 0, 0.72) !important;
          backdrop-filter: blur(12px) !important;
          -webkit-backdrop-filter: blur(12px) !important;
          padding: 22px !important;
          transition: transform 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease !important;
        }
        .exp-pro-card:hover {
          transform: translateY(-4px) !important;
          border-color: rgba(198, 248, 6, 0.35) !important;
          box-shadow: 0 20px 40px -16px rgba(132, 204, 22, 0.16) !important;
        }
        .exp-pro-desc {
          margin-bottom: 0 !important;
        }

        /* =========================================================
           MOBILE: PORTOFOLIO & RIWAYAT BERJEJER KE SAMPING (SMOOTH SCROLL)
           ========================================================= */
        @media (max-width: 860px) {
          .projects-bento-grid,
          .exp-cards-grid {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: stretch !important;
            gap: 14px !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            scroll-behavior: smooth !important;
            scroll-snap-type: x mandatory !important;
            -webkit-overflow-scrolling: touch !important;
            padding-bottom: 12px !important;
            scrollbar-width: thin !important;
            scrollbar-color: rgba(132, 204, 22, 0.45) rgba(255, 255, 255, 0.05) !important;
          }
          .projects-bento-grid::-webkit-scrollbar,
          .exp-cards-grid::-webkit-scrollbar {
            height: 5px;
          }
          .projects-bento-grid::-webkit-scrollbar-track,
          .exp-cards-grid::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 999px;
          }
          .projects-bento-grid::-webkit-scrollbar-thumb,
          .exp-cards-grid::-webkit-scrollbar-thumb {
            background: rgba(132, 204, 22, 0.45);
            border-radius: 999px;
          }
          .projects-bento-grid .project-pro-card,
          .exp-cards-grid .exp-pro-card {
            flex: 0 0 82% !important;
            min-width: 82% !important;
            max-width: 82% !important;
            scroll-snap-align: start !important;
          }
        }
        @media (max-width: 480px) {
          .projects-bento-grid .project-pro-card,
          .exp-cards-grid .exp-pro-card {
            flex: 0 0 85% !important;
            min-width: 85% !important;
            max-width: 85% !important;
          }
        }
      `}</style>

      <SmokeCursor />

      <motion.div
        id="scroll-progress"
        style={{ scaleX: smoothScrollProgress, transformOrigin: "0% 50%" }}
        aria-hidden="true"
      />

      <Navbar
        currentRoute={currentRoute}
        activeSection={activeSection}
        onThemeChange={setThemeMode}
      />

      {/* =======================================================
          HERO SECTION (TANPA CARD PEMBUNGKUS AGAR MENYATU)
         ======================================================= */}
      <section
        id="hero"
        ref={heroRef}
        className="hero-isolated"
        aria-label="Beranda"
      >
        <div
          className="hero-veil-layer"
          aria-hidden="true"
          style={{
            maskImage:
              "linear-gradient(to bottom, black 0%, black 76%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, black 76%, transparent 100%)",
          }}
        >
          <DarkVeil
            color="#84cc16"
            speed={isMobile ? 0.2 : 0.36}
            scale={1.05}
            flow={1}
            sheen={isMobile ? 0.14 : 0.24}
            glow={isMobile ? 0.16 : 0.28}
            grain={0}
            quality={isMobile ? 0.2 : 0.42}
            mouseInteraction={!isMobile}
            mouseStrength={0.9}
            intro={false}
            fade={0}
            opacity={0.55}
            lightMode={false}
          />
        </div>

        <LanyardCanvas heroRef={heroRef} />

        <motion.div
          className="hc"
          style={{
            y: heroTextY,
            opacity: heroTextOpacity,
            position: "relative",
            zIndex: 2,
          }}
        >
          <div>
            <h1>
              <span
                data-aos="fade-up"
                data-aos-delay="60"
                style={{ display: "inline-block" }}
              >
                Mengenal Saya Melalui
              </span>{" "}
              <span
                className="accent-word"
                data-aos="fade-up"
                data-aos-delay="110"
              >
                Karya
              </span>{" "}
              <span
                className="hero-title-gradient"
                data-aos="fade-up"
                data-aos-delay="160"
                style={{ display: "inline-block" }}
              >
                dan Pengalaman.
              </span>
            </h1>

            <p className="hero-desc" data-aos="fade-up" data-aos-delay="200">
              Lulusan S1 Teknologi Informasi dengan pengalaman dalam
              pengembangan aplikasi web, pengelolaan dokumen, pengolahan data,
              dan kegiatan administrasi.
            </p>

            <div className="hero-cta">
              <a
                className="btn p"
                href="#projects"
                aria-label="Lihat portofolio"
                data-aos="fade-up"
                data-aos-delay="260"
                onClick={(e) => handleSmoothAnchor(e, "#projects", 1.1)}
              >
                <span>Lihat Portofolio</span>
              </a>
              <a
                className="btn"
                href="#about"
                aria-label="Tentang saya"
                data-aos="fade-up"
                data-aos-delay="290"
                onClick={(e) => handleSmoothAnchor(e, "#about", 1.1)}
              >
                <span>Tentang Saya</span>
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      <main className="story-flow">
        {/* =======================================================
            ABOUT SECTION (GRADIENT KANAN & KIRI CENTER VERTIKAL)
           ======================================================= */}
        <section
          className="s sec-about story-chapter section-ambient-wrap"
          id="about"
        >
          <div className="section-ambient-sheen" aria-hidden="true" />
          <div
            className="section-ambient-orb section-ambient-orb-left"
            aria-hidden="true"
          />
          <div
            className="section-ambient-orb section-ambient-orb-right"
            aria-hidden="true"
          />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="sec-header-center" data-aos="fade-up">
              <span className="sec-kicker-pill">Profil</span>
              <h2>
                Tentang <span className="h2-lime">Saya</span>
              </h2>
              <p className="mu">
                Mengenal latar belakang, pengalaman, dan kemampuan yang saya
                miliki.
              </p>
            </div>

            <div className="about-split-grid">
              <div
                className="about-character-col"
                data-aos="fade-right"
                data-aos-delay="80"
                style={{ position: "relative" }}
              >
                <div className="about-character-glow">
                  <img
                    src="/images/karikatur-profil.webp"
                    alt="Ilustrasi Ahmad Duwi Setianto berseragam ITSNU Pekalongan"
                    className="about-character-img"
                    loading="lazy"
                  />
                </div>
              </div>

              <div
                className="about-content-col"
                data-aos="fade-left"
                data-aos-delay="120"
              >
                <h3 className="about-lead">
                  Halo, saya Ahmad Duwi Setianto, lulusan S1 Teknologi Informasi
                  ITSNU Pekalongan dengan IPK 3,66.
                </h3>

                <p className="about-paragraph">
                  Saya memiliki pengalaman melalui kegiatan magang, proyek
                  pengembangan sistem informasi, serta pelatihan dan uji
                  kompetensi. Latar belakang pendidikan memberikan saya
                  pemahaman mengenai teknologi informasi, pengelolaan data, dan
                  penggunaan aplikasi untuk mendukung kebutuhan pekerjaan.
                </p>

                <p className="about-paragraph">
                  Saya juga memiliki kemampuan dalam pengolahan data menggunakan
                  Microsoft Excel, penyusunan dokumen, pengarsipan, serta
                  pengembangan aplikasi berbasis web. Saya senang mempelajari
                  hal baru, bekerja secara terstruktur, dan menyelesaikan
                  tanggung jawab dengan teliti.
                </p>

                <div className="about-meta-grid">
                  <div className="about-meta-item">
                    <span className="about-meta-label">Domisili</span>
                    <span className="about-meta-val">
                      Pekalongan, Jawa Tengah
                    </span>
                  </div>
                  <div className="about-meta-item">
                    <span className="about-meta-label">Pendidikan</span>
                    <span className="about-meta-val">
                      S1 Teknologi Informasi
                    </span>
                  </div>
                  <div className="about-meta-item">
                    <span className="about-meta-label">IPK</span>
                    <span className="about-meta-val">3,66</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =======================================================
            SKILLS SECTION (2 GRUP BERJEJER + CARD TINGGI SAMA PERSIS + LOGO UPLOAD)
           ======================================================= */}
        <section
          className="s sec-skills story-chapter section-ambient-wrap"
          id="skills"
        >
          <div className="section-ambient-sheen" aria-hidden="true" />
          <div
            className="section-ambient-orb section-ambient-orb-left"
            aria-hidden="true"
          />
          <div
            className="section-ambient-orb section-ambient-orb-right"
            aria-hidden="true"
          />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="sec-header-center" data-aos="fade-up">
              <span className="sec-kicker-pill">Keahlian</span>
              <h2>
                Kompetensi dan <span className="h2-lime">Keahlian</span>
              </h2>
              <p className="mu">
                Kemampuan yang saya kembangkan melalui pendidikan, pengalaman
                praktik, pelatihan, dan pengerjaan proyek.
              </p>
            </div>

            <div className="skills-split-columns">
              {/* Grup Kiri: Teknologi Informasi */}
              <div
                className="skills-group-block"
                data-aos="fade-up"
                data-aos-delay="100"
              >
                <div className="skills-group-head">
                  <h3>Teknologi Informasi</h3>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span className="skills-scroll-hint mono">
                      Geser
                      <span
                        className="ms"
                        style={{ fontSize: 14 }}
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </span>
                    <span className="skills-col-badge">
                      {programmingSkills.length} Kompetensi
                    </span>
                  </div>
                </div>

                <div
                  className="skills-h-scroll"
                  role="region"
                  aria-label="Daftar keahlian Teknologi Informasi"
                  tabIndex={0}
                >
                  {programmingSkills.map((skill) =>
                    renderSkillCard(skill, "code"),
                  )}
                </div>
              </div>

              {/* Grup Kanan: Administrasi dan Pengelolaan Data */}
              <div
                className="skills-group-block"
                data-aos="fade-up"
                data-aos-delay="150"
              >
                <div className="skills-group-head">
                  <h3>Administrasi dan Pengelolaan Data</h3>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span className="skills-scroll-hint mono">
                      Geser
                      <span
                        className="ms"
                        style={{ fontSize: 14 }}
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </span>
                    <span className="skills-col-badge">
                      {officeSkills.length} Kompetensi
                    </span>
                  </div>
                </div>

                <div
                  className="skills-h-scroll"
                  role="region"
                  aria-label="Daftar keahlian Administrasi dan Pengelolaan Data"
                  tabIndex={0}
                >
                  {officeSkills.map((skill) =>
                    renderSkillCard(skill, "description"),
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =======================================================
            CERTIFICATES SECTION
           ======================================================= */}
        <section
          className="s sec-certs story-chapter section-ambient-wrap"
          id="certificates"
        >
          <div className="section-ambient-sheen" aria-hidden="true" />
          <div
            className="section-ambient-orb section-ambient-orb-left"
            aria-hidden="true"
          />
          <div
            className="section-ambient-orb section-ambient-orb-right"
            aria-hidden="true"
          />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="sec-header-center" data-aos="fade-up">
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
              <div className="sec-header-action">
                <a
                  className="btn sm"
                  href="#/certificates"
                  aria-label="Lihat semua sertifikat"
                >
                  <span>Lihat Semua</span>
                </a>
              </div>
            </div>

            {concaveCertItems.length === 0 ? (
              <p className="mu" style={{ textAlign: "center" }}>
                Belum ada data sertifikat yang ditampilkan.
              </p>
            ) : (
              <ConcaveCarousel
                items={concaveCertItems}
                isMobile={isMobile}
                onItemClick={(item) => {
                  if (item?.id) {
                    window.location.hash = `#/certificates/${item.id}`;
                  }
                }}
              />
            )}
          </div>
        </section>

        {/* =======================================================
            PROJECTS SECTION (CLEAN TANPA GARIS LINE BAWAH)
           ======================================================= */}
        <section
          className="s sec-projects story-chapter section-ambient-wrap"
          id="projects"
        >
          <div className="section-ambient-sheen" aria-hidden="true" />
          <div
            className="section-ambient-orb section-ambient-orb-left"
            aria-hidden="true"
          />
          <div
            className="section-ambient-orb section-ambient-orb-right"
            aria-hidden="true"
          />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="sec-header-center" data-aos="fade-up">
              <span className="sec-kicker-pill">Portofolio</span>
              <h2>
                Proyek dan <span className="h2-lime">Karya</span>
              </h2>
              <p className="mu">
                Beberapa proyek yang pernah saya kerjakan sebagai bentuk
                penerapan pengetahuan dan keterampilan dalam bidang teknologi
                informasi, pengembangan sistem, serta pemecahan kebutuhan
                operasional.
              </p>
              <div className="sec-header-action">
                <a
                  className="btn sm"
                  href="#/projects"
                  aria-label="Lihat semua proyek"
                >
                  <span>Semua Proyek</span>
                </a>
              </div>
            </div>

            {projectsLoading ? (
              <p className="mu mono" style={{ textAlign: "center" }}>
                Memuat daftar proyek dan karya...
              </p>
            ) : projectCards.length === 0 ? (
              <p className="mu" style={{ textAlign: "center" }}>
                Belum ada proyek yang ditampilkan.
              </p>
            ) : (
              <div className="projects-bento-grid">
                {projectCards.map((proj, idx) => (
                  <a
                    key={proj.id}
                    href={`#/projects/${proj.id}`}
                    aria-label={`Buka detail ${proj.title}`}
                    className="project-pro-card"
                    data-aos="fade-up"
                    data-aos-delay={Math.min(80 + idx * 55, 280)}
                  >
                    <div className="project-pro-media">
                      <span className="project-corner-badge">
                        {proj.category}
                      </span>

                      {proj.image ? (
                        <img src={proj.image} alt={proj.alt} loading="lazy" />
                      ) : (
                        <div className="project-pro-fallback">
                          <span
                            className="ms"
                            style={{
                              fontSize: 32,
                              color: "var(--lime)",
                              marginBottom: 8,
                            }}
                            aria-hidden="true"
                          >
                            deployed_code
                          </span>
                          <span
                            className="mono"
                            style={{ fontSize: 11.5, color: "#cbd5e1" }}
                          >
                            PRATINJAU PROYEK
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="project-pro-body">
                      <div>
                        <div
                          className="project-pro-meta-row"
                          style={{ marginBottom: 14 }}
                        >
                          <span className="project-pro-stack-label">
                            <span
                              className="project-pro-stack-icon"
                              aria-hidden="true"
                            >
                              <span className="ms" style={{ fontSize: 14 }}>
                                terminal
                              </span>
                            </span>
                            <span
                              style={{
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {proj.primaryTech}
                            </span>
                          </span>
                          <span className="project-pro-pill">PORTOFOLIO</span>
                        </div>

                        <h3 className="project-pro-title">{proj.title}</h3>
                        <p className="project-pro-desc">{proj.description}</p>

                        <div className="project-pro-tags">
                          {proj.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="project-pro-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="project-pro-footer">
                        <div className="project-pro-status-row">
                          <span className="mu">Lihat Detail Proyek</span>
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
                ))}
              </div>
            )}
          </div>
        </section>

        {/* =======================================================
            EXPERIENCE SECTION (CLEAN TANPA GARIS LINE BAWAH)
           ======================================================= */}
        <section
          className="s sec-experience story-chapter section-ambient-wrap"
          id="experience"
        >
          <div className="section-ambient-sheen" aria-hidden="true" />
          <div
            className="section-ambient-orb section-ambient-orb-left"
            aria-hidden="true"
          />
          <div
            className="section-ambient-orb section-ambient-orb-right"
            aria-hidden="true"
          />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="sec-header-center" data-aos="fade-up">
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

            <div className="exp-cards-grid">
              {EXPERIENCE.map((item, idx) => (
                <article
                  className="exp-pro-card"
                  key={item.role}
                  data-aos="fade-up"
                  data-aos-delay={Math.min(80 + idx * 60, 260)}
                >
                  <div>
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
                    <p className="exp-pro-desc">{item.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* =======================================================
            CONTACT SECTION
           ======================================================= */}
        <section
          className="s sec-contact story-chapter section-ambient-wrap"
          id="contact"
        >
          <div className="section-ambient-sheen" aria-hidden="true" />
          <div
            className="section-ambient-orb section-ambient-orb-left"
            aria-hidden="true"
          />
          <div
            className="section-ambient-orb section-ambient-orb-right"
            aria-hidden="true"
          />

          <div className="w" style={{ position: "relative", zIndex: 1 }}>
            <div className="sec-header-center" data-aos="fade-up">
              <span className="sec-kicker-pill">Kontak</span>
              <h2>
                Mari <span className="h2-lime">Terhubung</span>
              </h2>
              <p className="mu">
                Terima kasih telah mengunjungi portofolio saya. Saya terbuka
                untuk kesempatan kerja, pengalaman profesional, serta kolaborasi
                yang dapat memberikan ruang untuk berkembang dan berkontribusi.
                Silakan hubungi saya melalui kontak berikut.
              </p>
            </div>

            <div
              className="contact-strip"
              data-aos="fade-up"
              data-aos-delay="140"
            >
              <div className="contact-cell">
                <div>
                  <span className="mono mu" style={{ fontSize: 12 }}>
                    EMAIL
                  </span>
                  <p
                    style={{
                      fontWeight: 500,
                      margin: "8px 0 0",
                      fontSize: 14.5,
                      color: "#ffffff",
                    }}
                  >
                    setiantoahamad02@gmail.com
                  </p>
                </div>
                <button
                  type="button"
                  className="btn sm"
                  aria-label="Salin alamat email"
                  onClick={copyEmail}
                  style={{ alignSelf: "flex-start" }}
                >
                  <span
                    className="ms"
                    style={{ fontSize: 15 }}
                    aria-hidden="true"
                  >
                    content_copy
                  </span>
                  <span>{copied ? "Tersalin" : "Salin Email"}</span>
                </button>
              </div>

              <div className="contact-cell">
                <div>
                  <span className="mono mu" style={{ fontSize: 12 }}>
                    WHATSAPP
                  </span>
                  <p
                    style={{
                      fontWeight: 500,
                      margin: "8px 0 0",
                      fontSize: 14.5,
                      color: "#ffffff",
                    }}
                  >
                    0856-4063-6177
                  </p>
                </div>
                <a
                  className="btn sm p"
                  aria-label="Hubungi lewat WhatsApp"
                  href="https://wa.me/6285640636177"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ alignSelf: "flex-start" }}
                >
                  <span
                    className="ms"
                    style={{ fontSize: 15 }}
                    aria-hidden="true"
                  >
                    chat
                  </span>
                  <span>Chat WhatsApp</span>
                </a>
              </div>

              <a
                className="contact-cell"
                aria-label="Profil LinkedIn Ahmad Duwi Setianto"
                href="https://www.linkedin.com/in/ahmad-duwi-setianto-47970228b/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div>
                  <span className="mono mu" style={{ fontSize: 12 }}>
                    LINKEDIN
                  </span>
                  <p
                    style={{
                      fontWeight: 500,
                      margin: "8px 0 0",
                      fontSize: 14.5,
                      color: "#ffffff",
                    }}
                  >
                    /in/ahmad-duwi-setianto
                  </p>
                </div>
                <span
                  className="mono"
                  style={{ fontSize: 12, color: "var(--ac)" }}
                >
                  Buka Profil ↗
                </span>
              </a>

              <a
                className="contact-cell"
                aria-label="Profil GitHub Ahmad Duwi Setianto"
                href="https://github.com/AhmadDuwiSetianto"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div>
                  <span className="mono mu" style={{ fontSize: 12 }}>
                    GITHUB
                  </span>
                  <p
                    style={{
                      fontWeight: 500,
                      margin: "8px 0 0",
                      fontSize: 14.5,
                      color: "#ffffff",
                    }}
                  >
                    @AhmadDuwiSetianto
                  </p>
                </div>
                <span
                  className="mono"
                  style={{ fontSize: 12, color: "var(--ac)" }}
                >
                  Lihat Repositori ↗
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* =======================================================
          FOOTER
         ======================================================= */}
      <footer
        className="mono footer-isolated"
        data-aos="fade-up"
        data-aos-delay="60"
      >
        <span>© 2026 Ahmad Duwi Setianto · Pekalongan</span>
        <a href="#/admin" aria-label="Masuk ke Panel Admin">
          Panel Admin
        </a>
        <a
          href="#/"
          aria-label="Kembali ke bagian atas halaman"
          onClick={(e) => handleSmoothAnchor(e, "#/", 1.1)}
        >
          Kembali ke Atas ↑
        </a>
      </footer>
    </>
  );
}