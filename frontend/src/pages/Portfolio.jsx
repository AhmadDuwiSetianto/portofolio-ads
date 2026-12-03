import { useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import api from "../api";
import ConcaveCarousel from "../components/ConcaveCarousel";
import DarkVeil from "../components/DarkVeil";
import LanyardCanvas from "../components/LanyardCanvas";
import Navbar from "../components/Navbar";
import SectionAmbient from "../components/SectionAmbient";
import SmokeCursor from "../components/SmokeCursor";
import {
  detectSkillCategory,
  EXPERIENCE,
  STORY_CHAPTERS,
} from "../data/portfolioData";
import { extractMediaUrl, resolveSkillLogoUrl } from "../utils/media";
import "../electric-cloud-theme.css";

const upsertMeta = (attrName, attrValue, content) => {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const extractRows = (res) => {
  if (!res) return [];
  if (Array.isArray(res.data?.data?.data)) return res.data.data.data;
  if (Array.isArray(res.data?.data)) return res.data.data;
  if (Array.isArray(res.data)) return res.data;
  return [];
};

const normalizeExperiences = (rawList) => {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return EXPERIENCE;
  }

  const mapped = rawList.map((item, idx) => ({
    id: item.id ?? `api-exp-${idx}`,
    period: item.period || item.year || item.duration || "Periode",
    role:
      item.role || item.title || item.position || "Pengalaman & Pendidikan",
    place:
      item.place || item.institution || item.company || item.location || "",
    desc: item.desc || item.description || item.summary || "",
  }));

  const seen = new Set(
    mapped.map(
      (m) =>
        `${m.role.toLowerCase().trim()}|${m.period.toLowerCase().trim()}`,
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

export default function Portfolio({ currentRoute }) {
  const heroRef = useRef(null);
  const lenisRef = useRef(null);

  const [apiSkills, setApiSkills] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [experiences, setExperiences] = useState(EXPERIENCE);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("#hero");
  const [copied, setTersalin] = useState(false);

  const [themeMode, setThemeMode] = useState(
    () => localStorage.getItem("theme") || "dark",
  );
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 860);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", themeMode);
    localStorage.setItem("theme", themeMode);
  }, [themeMode]);

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 30,
    mass: 0.2,
  });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroTextY = useTransform(heroScrollProgress, [0, 1], [0, -56]);
  const heroTextOpacity = useTransform(
    heroScrollProgress,
    [0, 0.85],
    [1, 0.25],
  );

  useEffect(() => {
    if (isMobile) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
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
  }, [isMobile]);

  useEffect(() => {
    const title = "Ahmad Duwi Setianto — Portofolio IT & Administrasi";
    const description =
      "Portofolio Ahmad Duwi Setianto, lulusan S1 Teknologi Informasi ITSNU Pekalongan (IPK 3,66) dengan pengalaman dalam pengembangan aplikasi web, pengelolaan dokumen, pengolahan data, dan administrasi.";
    const canonicalUrl = "https://ahmad-duwi-setianto.vercel.app/";
    const ogImage = `${canonicalUrl}images/karikatur-profil.webp`;

    document.documentElement.lang = "id";
    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta(
      "name",
      "keywords",
      "Ahmad Duwi Setianto, Portofolio IT, Web Developer, Laravel, React, Administrasi, Pengolahan Data, Pekalongan, ITSNU Pekalongan",
    );
    upsertMeta("name", "author", "Ahmad Duwi Setianto");
    upsertMeta("name", "robots", "index, follow, max-image-preview:large");
    upsertMeta(
      "name",
      "theme-color",
      themeMode === "light" ? "#f8fafc" : "#070a0f",
    );

    upsertMeta("property", "og:locale", "id_ID");
    upsertMeta("property", "og:site_name", "Portofolio Ahmad Duwi Setianto");
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:image", ogImage);
    upsertMeta("property", "og:image:alt", "Ahmad Duwi Setianto");

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", ogImage);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);

    const schemaId = "person-jsonld-schema";
    let schemaScript = document.getElementById(schemaId);
    if (!schemaScript) {
      schemaScript = document.createElement("script");
      schemaScript.id = schemaId;
      schemaScript.type = "application/ld+json";
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Ahmad Duwi Setianto",
      url: canonicalUrl,
      image: ogImage,
      jobTitle: "IT & Web Developer / Administrasi",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Pekalongan",
        addressRegion: "Jawa Tengah",
        addressCountry: "ID",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "ITSNU Pekalongan",
      },
      sameAs: [
        "https://www.linkedin.com/in/ahmad-duwi-setianto-47970228b/",
        "https://github.com/AhmadDuwiSetianto",
      ],
    });
  }, [themeMode]);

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
      api.get("/experiences"),
      api.get("/experience"),
    ]).then(([skillsRes, certsRes, projectsRes, expsRes, expSingleRes]) => {
      if (!active) return;
      if (skillsRes.status === "fulfilled") {
        setApiSkills(extractRows(skillsRes.value));
      }
      if (certsRes.status === "fulfilled") {
        setCertificates(extractRows(certsRes.value));
      }
      if (projectsRes.status === "fulfilled") {
        setProjects(extractRows(projectsRes.value));
      }

      const expRows =
        expsRes.status === "fulfilled" && extractRows(expsRes.value).length > 0
          ? extractRows(expsRes.value)
          : expSingleRes.status === "fulfilled"
            ? extractRows(expSingleRes.value)
            : [];

      if (expRows.length > 0) {
        setExperiences(normalizeExperiences(expRows));
      }
      setProjectsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const { programmingSkills, officeSkills } = useMemo(() => {
    const normalized = apiSkills.map((s) => ({
      ...s,
      category: detectSkillCategory(s),
    }));
    return {
      programmingSkills: normalized.filter((s) => s.category === "programming"),
      officeSkills: normalized.filter((s) => s.category === "office"),
    };
  }, [apiSkills]);

  useEffect(() => {
    const aosElements = Array.from(document.querySelectorAll("[data-aos]"));
    if (!aosElements.length) return;

    aosElements.forEach((el) => {
      const delay = Math.min(
        Number(el.getAttribute("data-aos-delay") || 0),
        240,
      );
      el.style.setProperty("--aos-delay", `${delay}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("aos-animate");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -12px 0px",
      },
    );

    aosElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [programmingSkills, officeSkills, certificates, projects, experiences]);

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
      const pos = window.scrollY + window.innerHeight * 0.35;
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
  }, [certificates, projects, experiences]);

  const handleSmoothAnchor = (e, selector, duration = 1.05) => {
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
                  width="46"
                  height="46"
                  loading="lazy"
                  decoding="async"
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
        #hero,
        .hero-isolated,
        .hero-isolated .hc,
        .hero-isolated .hc > div {
          background: transparent !important;
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
        }
        .hero-isolated {
          position: relative !important;
          overflow: hidden !important;
        }
        .hero-isolated::before,
        .hero-isolated::after,
        .hero-isolated .hc::before,
        .hero-isolated .hc::after {
          display: none !important;
        }
        .hero-isolated canvas#lanyard {
          position: absolute !important;
          inset: 0 !important;
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          opacity: 1 !important;
          visibility: visible !important;
          z-index: 1 !important;
          pointer-events: auto !important;
        }
        @media (max-width: 860px) {
          .hero-isolated {
            padding-left: 0 !important;
            padding-right: 0 !important;
            height: 100svh !important;
            min-height: 680px !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: flex-end !important;
            padding-bottom: 42px !important;
          }
          .hero-isolated .hc {
            width: 100% !important;
            max-width: 100% !important;
            padding: 315px 20px 0 !important;
            pointer-events: none !important;
          }
          .hero-isolated .hc a,
          .hero-isolated .hc button {
            pointer-events: auto !important;
          }
        }

        .hero-cta {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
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
            gap: 10px !important;
          }
          .hero-cta .btn {
            padding: 0 16px !important;
            height: 38px !important;
            font-size: 12.5px !important;
          }
        }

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
          background: transparent !important;
        }
        .sec-about::before, .sec-about::after,
        .sec-skills::before, .sec-skills::after,
        .sec-certs::before, .sec-certs::after,
        .sec-projects::before, .sec-projects::after,
        .sec-experience::before, .sec-experience::after,
        .sec-contact::before, .sec-contact::after {
          display: none !important;
        }

        /* Performance: isolate paint for below-the-fold sections */
        .sec-skills,
        .sec-certs,
        .sec-projects,
        .sec-experience,
        .sec-contact {
          content-visibility: auto;
          contain-intrinsic-size: 1px 520px;
        }

        #experience {
          scroll-margin-top: 84px;
        }

        /* About Meta Grid: selalu 3 kolom sejajar di desktop maupun mobile */
        .about-meta-grid {
          display: grid !important;
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          gap: 12px !important;
          align-items: stretch !important;
        }
        .about-meta-item {
          min-width: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: center !important;
        }
        .about-meta-label {
          font-size: 11.5px !important;
          line-height: 1.3 !important;
        }
        .about-meta-val {
          font-size: 14px !important;
          line-height: 1.35 !important;
          word-break: break-word !important;
        }
        @media (max-width: 640px) {
          .about-meta-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 8px !important;
          }
          .about-meta-item {
            padding: 10px 8px !important;
            border-radius: 12px !important;
          }
          .about-meta-label {
            font-size: 10px !important;
          }
          .about-meta-val {
            font-size: 11.5px !important;
            line-height: 1.3 !important;
          }
        }

        /* Section Bottom Action Button */
        .sec-bottom-action {
          display: flex;
          justify-content: center;
          align-items: center;
          margin-top: 24px;
        }

        .section-ambient-wrap {
          position: relative;
          overflow: visible !important;
        }
        .section-ambient-orb {
          position: absolute;
          top: 50%;
          pointer-events: none;
          border-radius: 9999px;
          filter: blur(96px);
          z-index: 0;
        }
        .section-ambient-orb-left {
          width: 420px;
          height: 420px;
          left: 16%;
          transform: translate3d(-50%, -50%, 0);
          background: radial-gradient(
            circle,
            rgba(132, 204, 22, 0.22) 0%,
            rgba(198, 248, 6, 0.08) 45%,
            transparent 74%
          );
          animation: sectionOrbLeftPulse 14s ease-in-out infinite alternate;
        }
        .section-ambient-orb-right {
          width: 420px;
          height: 420px;
          right: 12%;
          transform: translate3d(50%, -50%, 0);
          background: radial-gradient(
            circle,
            rgba(132, 204, 22, 0.18) 0%,
            rgba(16, 185, 129, 0.09) 46%,
            transparent 75%
          );
          animation: sectionOrbRightPulse 16s ease-in-out infinite alternate;
        }
        .section-ambient-sheen {
          position: absolute;
          top: -120px;
          bottom: -120px;
          left: 0;
          right: 0;
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(
            ellipse 78% 58% at 50% 50%,
            rgba(132, 204, 22, 0.06) 0%,
            rgba(16, 185, 129, 0.02) 48%,
            transparent 82%
          );
        }
        @keyframes sectionOrbLeftPulse {
          0% { transform: translate3d(-50%, -50%, 0) scale(0.96); }
          100% { transform: translate3d(calc(-50% + 12px), calc(-50% - 10px), 0) scale(1.05); }
        }
        @keyframes sectionOrbRightPulse {
          0% { transform: translate3d(50%, -50%, 0) scale(1); }
          100% { transform: translate3d(calc(50% - 14px), calc(-50% + 10px), 0) scale(1.05); }
        }
        @media (max-width: 860px) {
          .section-ambient-orb {
            filter: blur(52px);
            animation: none !important;
          }
          .section-ambient-orb-left {
            width: 240px;
            height: 240px;
            top: 34%;
            left: 50%;
            transform: translate3d(-50%, -50%, 0);
          }
          .section-ambient-orb-right {
            width: 240px;
            height: 240px;
            top: 72%;
            right: 50%;
            transform: translate3d(50%, -50%, 0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .section-ambient-orb {
            animation: none !important;
          }
        }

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
        .skills-h-scroll .skill-clean-card {
          flex: 0 0 calc(50% - 6px) !important;
          min-width: calc(50% - 6px) !important;
          max-width: calc(50% - 6px) !important;
          height: 215px !important;
          box-sizing: border-box !important;
          scroll-snap-align: start !important;
          padding: 16px !important;
          border-radius: 16px !important;
          background: rgba(13, 17, 23, 0.84) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: flex-start !important;
          transition: transform 0.22s ease, border-color 0.22s ease !important;
        }
        @media (min-width: 861px) {
          .skills-h-scroll .skill-clean-card,
          .project-pro-card,
          .exp-pro-card {
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
          }
        }
        .skills-h-scroll .skill-clean-card:hover {
          transform: translateY(-2px) !important;
          border-color: rgba(198, 248, 6, 0.35) !important;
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
          padding: 0 !important;
        }
        .skill-logo-img {
          width: 46px !important;
          height: 46px !important;
          object-fit: contain !important;
          display: block !important;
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

        .project-pro-bar,
        .exp-pro-bar,
        .exp-pro-footer {
          display: none !important;
        }
        .project-pro-card,
        .exp-pro-card {
          border-radius: 18px !important;
          background: rgba(13, 17, 23, 0.84) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          transition: transform 0.25s ease, border-color 0.25s ease !important;
        }
        .project-pro-card {
          overflow: hidden !important;
        }
        .exp-pro-card {
          padding: 22px !important;
        }
        .project-pro-card:hover,
        .exp-pro-card:hover {
          transform: translateY(-3px) !important;
          border-color: rgba(198, 248, 6, 0.35) !important;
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
        }
        .project-pro-status-row,
        .exp-pro-desc {
          margin-bottom: 0 !important;
        }

        /* Horizontal scroll untuk Riwayat jika > 3 */
        .exp-scroll-bar {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
          margin-bottom: 12px;
        }
        .exp-cards-grid--scroll {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: stretch !important;
          gap: 16px !important;
          width: 100% !important;
          max-width: 100% !important;
          overflow-x: auto !important;
          overflow-y: hidden !important;
          scroll-behavior: smooth !important;
          scroll-snap-type: x mandatory !important;
          -webkit-overflow-scrolling: touch !important;
          padding-bottom: 14px !important;
          scrollbar-width: thin !important;
          scrollbar-color: rgba(132, 204, 22, 0.5) rgba(255, 255, 255, 0.06) !important;
        }
        .exp-cards-grid--scroll .exp-pro-card {
          flex: 0 0 calc((100% - 32px) / 3) !important;
          min-width: calc((100% - 32px) / 3) !important;
          max-width: calc((100% - 32px) / 3) !important;
          box-sizing: border-box !important;
          scroll-snap-align: start !important;
        }
        @media (max-width: 1024px) {
          .exp-cards-grid--scroll .exp-pro-card {
            flex: 0 0 54% !important;
            min-width: 54% !important;
            max-width: 54% !important;
          }
        }

        @media (max-width: 860px) {
          .projects-bento-grid,
          .exp-cards-grid,
          .exp-cards-grid--scroll {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: stretch !important;
            gap: 14px !important;
            width: 100% !important;
            max-width: 100% !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            scroll-snap-type: x mandatory !important;
            -webkit-overflow-scrolling: touch !important;
            padding-bottom: 12px !important;
          }
          .projects-bento-grid .project-pro-card,
          .exp-cards-grid .exp-pro-card,
          .exp-cards-grid--scroll .exp-pro-card {
            flex: 0 0 82% !important;
            min-width: 82% !important;
            max-width: 82% !important;
            scroll-snap-align: start !important;
          }
        }
        @media (max-width: 480px) {
          .projects-bento-grid .project-pro-card,
          .exp-cards-grid .exp-pro-card,
          .exp-cards-grid--scroll .exp-pro-card {
            flex: 0 0 85% !important;
            min-width: 85% !important;
            max-width: 85% !important;
          }
        }

        /* =========================================================
           LIGHT MODE OVERRIDES (Mode Terang)
           ========================================================= */
        html[data-theme="light"] .skills-h-scroll .skill-clean-card,
        html[data-theme="light"] .project-pro-card,
        html[data-theme="light"] .exp-pro-card {
          background: rgba(255, 255, 255, 0.92) !important;
          border: 1px solid rgba(15, 23, 42, 0.1) !important;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06) !important;
          color: #0f172a !important;
        }
        html[data-theme="light"] .skills-h-scroll .skill-clean-card:hover,
        html[data-theme="light"] .project-pro-card:hover,
        html[data-theme="light"] .exp-pro-card:hover {
          border-color: rgba(101, 163, 13, 0.55) !important;
          box-shadow: 0 14px 32px rgba(101, 163, 13, 0.12) !important;
        }
        html[data-theme="light"] .skills-h-scroll {
          scrollbar-color: rgba(101, 163, 13, 0.45) rgba(15, 23, 42, 0.06) !important;
        }
        html[data-theme="light"] .exp-cards-grid--scroll {
          scrollbar-color: rgba(101, 163, 13, 0.45) rgba(15, 23, 42, 0.06) !important;
        }
        html[data-theme="light"] .skills-scroll-hint {
          color: #475569 !important;
        }
        html[data-theme="light"] .project-pro-title,
        html[data-theme="light"] .exp-pro-role,
        html[data-theme="light"] .skills-h-scroll .skill-clean-body h4,
        html[data-theme="light"] .about-lead,
        html[data-theme="light"] .about-meta-val {
          color: #0f172a !important;
        }
        html[data-theme="light"] .project-pro-desc,
        html[data-theme="light"] .exp-pro-desc,
        html[data-theme="light"] .about-paragraph,
        html[data-theme="light"] .mu {
          color: #475569 !important;
        }
        html[data-theme="light"] .project-pro-footer {
          border-top: 1px solid rgba(15, 23, 42, 0.08) !important;
        }
        html[data-theme="light"] .project-pro-status-row span:last-child,
        html[data-theme="light"] .h2-lime,
        html[data-theme="light"] .accent-word {
          color: #4d7c0f !important;
          text-shadow: none !important;
        }
        html[data-theme="light"] .contact-cell {
          background: rgba(255, 255, 255, 0.92) !important;
          border: 1px solid rgba(15, 23, 42, 0.1) !important;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05) !important;
        }
        html[data-theme="light"] .contact-cell p {
          color: #0f172a !important;
        }
        html[data-theme="light"] .about-meta-item {
          background: rgba(255, 255, 255, 0.9) !important;
          border: 1px solid rgba(15, 23, 42, 0.1) !important;
        }
        html[data-theme="light"] .section-ambient-orb-left {
          background: radial-gradient(
            circle,
            rgba(132, 204, 22, 0.14) 0%,
            rgba(198, 248, 6, 0.04) 45%,
            transparent 74%
          );
        }
        html[data-theme="light"] .section-ambient-orb-right {
          background: radial-gradient(
            circle,
            rgba(16, 185, 129, 0.12) 0%,
            rgba(132, 204, 22, 0.05) 46%,
            transparent 75%
          );
        }
      `}</style>

      {!isMobile && <SmokeCursor />}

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
            speed={isMobile ? 0.16 : 0.34}
            scale={1.05}
            flow={1}
            sheen={isMobile ? 0.1 : 0.22}
            glow={isMobile ? 0.12 : 0.26}
            grain={0}
            quality={isMobile ? 0.2 : 0.4}
            mouseInteraction={!isMobile}
            mouseStrength={0.9}
            intro={false}
            fade={0}
            opacity={themeMode === "light" ? 0.38 : 0.55}
            lightMode={themeMode === "light"}
          />
        </div>

        <LanyardCanvas heroRef={heroRef} isMobile={isMobile} />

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
                data-aos-delay="40"
                style={{ display: "inline-block" }}
              >
                Mengenal Saya Melalui
              </span>{" "}
              <span
                className="accent-word"
                data-aos="fade-up"
                data-aos-delay="80"
              >
                Karya
              </span>{" "}
              <span
                className="hero-title-gradient"
                data-aos="fade-up"
                data-aos-delay="120"
                style={{ display: "inline-block" }}
              >
                dan Pengalaman.
              </span>
            </h1>

            <p className="hero-desc" data-aos="fade-up" data-aos-delay="160">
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
                data-aos-delay="200"
                onClick={(e) => handleSmoothAnchor(e, "#projects", 1.05)}
              >
                <span>Lihat Portofolio</span>
              </a>
              <a
                className="btn"
                href="#about"
                aria-label="Tentang saya"
                data-aos="fade-up"
                data-aos-delay="230"
                onClick={(e) => handleSmoothAnchor(e, "#about", 1.05)}
              >
                <span>Tentang Saya</span>
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      <main className="story-flow">
        <section
          className="s sec-about story-chapter section-ambient-wrap"
          id="about"
        >
          <SectionAmbient />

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
                data-aos-delay="60"
                style={{ position: "relative" }}
              >
                <div className="about-character-glow">
                  <img
                    src="/images/karikatur-profil.webp"
                    alt="Ilustrasi Ahmad Duwi Setianto berseragam ITSNU Pekalongan"
                    className="about-character-img"
                    width="380"
                    height="460"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>
              </div>

              <div
                className="about-content-col"
                data-aos="fade-left"
                data-aos-delay="100"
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

        <section
          className="s sec-skills story-chapter section-ambient-wrap"
          id="skills"
        >
          <SectionAmbient />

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
              <div
                className="skills-group-block"
                data-aos="fade-up"
                data-aos-delay="80"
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

              <div
                className="skills-group-block"
                data-aos="fade-up"
                data-aos-delay="120"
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

        <section
          className="s sec-certs story-chapter section-ambient-wrap"
          id="certificates"
        >
          <SectionAmbient />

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

            <div className="sec-bottom-action" data-aos="fade-up">
              <a
                className="btn sm"
                href="#/certificates"
                aria-label="Lihat semua sertifikat"
              >
                <span>Lihat Semua</span>
                <span
                  className="ms"
                  style={{ fontSize: 16 }}
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </a>
            </div>
          </div>
        </section>

        <section
          className="s sec-projects story-chapter section-ambient-wrap"
          id="projects"
        >
          <SectionAmbient />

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
                    data-aos-delay={Math.min(60 + idx * 45, 220)}
                  >
                    <div className="project-pro-media">
                      <span className="project-corner-badge">
                        {proj.category}
                      </span>

                      {proj.image ? (
                        <img
                          src={proj.image}
                          alt={proj.alt}
                          width="640"
                          height="360"
                          loading="lazy"
                          decoding="async"
                        />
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

            <div className="sec-bottom-action" data-aos="fade-up">
              <a
                className="btn sm"
                href="#/projects"
                aria-label="Lihat semua proyek"
              >
                <span>Semua Proyek</span>
                <span
                  className="ms"
                  style={{ fontSize: 16 }}
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </a>
            </div>
          </div>
        </section>

        <section
          className="s sec-experience story-chapter section-ambient-wrap"
          id="experience"
        >
          <SectionAmbient />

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

            {experiences.length > 3 && (
              <div className="exp-scroll-bar">
                <span className="skills-scroll-hint mono">
                  Geser ({experiences.length} Riwayat)
                  <span
                    className="ms"
                    style={{ fontSize: 14 }}
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </span>
              </div>
            )}

            <div
              className={`exp-cards-grid ${
                experiences.length > 3 ? "exp-cards-grid--scroll" : ""
              }`}
              role="region"
              aria-label="Daftar Pendidikan dan Pengalaman"
              tabIndex={0}
            >
              {experiences.map((item, idx) => (
                <article
                  className="exp-pro-card"
                  key={item.id ?? `${item.role}-${idx}`}
                  data-aos="fade-up"
                  data-aos-delay={Math.min(60 + idx * 50, 200)}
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

                    {item.place && (
                      <p className="exp-pro-place mono">{item.place}</p>
                    )}
                    <h3 className="exp-pro-role">{item.role}</h3>
                    {item.desc && <p className="exp-pro-desc">{item.desc}</p>}
                  </div>
                </article>
              ))}
            </div>

            <div className="sec-bottom-action" data-aos="fade-up">
              <a
                className="btn sm"
                href="#/experience"
                aria-label="Lihat semua riwayat"
              >
                <span>Lihat Semua</span>
                <span
                  className="ms"
                  style={{ fontSize: 16 }}
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </a>
            </div>
          </div>
        </section>

        <section
          className="s sec-contact story-chapter section-ambient-wrap"
          id="contact"
        >
          <SectionAmbient />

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
              data-aos-delay="100"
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
                      color: "var(--tx, #ffffff)",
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
                      color: "var(--tx, #ffffff)",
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
                      color: "var(--tx, #ffffff)",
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
                      color: "var(--tx, #ffffff)",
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

      <footer
        className="mono footer-isolated"
        data-aos="fade-up"
        data-aos-delay="40"
      >
        <span>© 2026 Ahmad Duwi Setianto · Pekalongan</span>
        <a href="#/admin" aria-label="Masuk ke Panel Admin">
          Panel Admin
        </a>
        <a
          href="#/"
          aria-label="Kembali ke bagian atas halaman"
          onClick={(e) => handleSmoothAnchor(e, "#/", 1.05)}
        >
          Kembali ke Atas ↑
        </a>
      </footer>
    </>
  );
}