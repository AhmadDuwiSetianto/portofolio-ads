import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import api from "../api";

const CACHE_KEYS = {
  skills: "ads_admin_cache_skills_v1",
  projects: "ads_admin_cache_projects_v1",
  certs: "ads_admin_cache_certs_v1",
  experiences: "ads_admin_cache_experiences_v1",
};

const readCache = (key) => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeCache = (key, data) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Abaikan jika storage penuh
  }
};

const EMPTY_SKILL = {
  icon: "code",
  name: "",
  description: "",
  percentage: 85,
  sort_order: 0,
  image: null,
};
const EMPTY_CERT = {
  title: "",
  issuer: "",
  issued_date: "",
  credential_id: "",
  credential_url: "",
  description: "",
  image: null,
};
const EMPTY_PROJECT = {
  title: "",
  icon: "deployed_code",
  summary: "",
  description: "",
  tags: "",
  live_url: "",
  repo_url: "",
  image: null,
};
const EMPTY_EXPERIENCE = {
  period: "",
  role: "",
  place: "",
  description: "",
  sort_order: 1,
};

const DEFAULT_OFFICE_SKILLS_SEED = [
  {
    name: "Microsoft Word",
    icon: "description",
    description:
      "Penyusunan surat resmi, laporan kegiatan, notulensi, dan perapian format dokumen perkantoran.",
    percentage: 86,
    sort_order: 10,
  },
  {
    name: "Microsoft Excel",
    icon: "table_chart",
    description:
      "Penginputan data, penggunaan rumus pengolahan tabel, penyaringan informasi, dan pembuatan laporan rekap.",
    percentage: 85,
    sort_order: 11,
  },
  {
    name: "Pengolahan dan Rekapitulasi Data",
    icon: "analytics",
    description:
      "Pengecekan ketepatan data, pengelompokan informasi, dan penyusunan ringkasan laporan secara berkala.",
    percentage: 85,
    sort_order: 12,
  },
  {
    name: "Penyusunan Dokumen",
    icon: "edit_document",
    description:
      "Pembuatan dokumen administrasi, panduan operasional, dan kelengkapan berkas sesuai standar kerja.",
    percentage: 85,
    sort_order: 13,
  },
  {
    name: "Pengarsipan Dokumen",
    icon: "folder_managed",
    description:
      "Penataan, penamaan, dan pengelompokan arsip fisik maupun digital agar mudah ditelusuri kembali.",
    percentage: 86,
    sort_order: 14,
  },
  {
    name: "Administrasi dan Pencatatan",
    icon: "assignment",
    description:
      "Pencatatan aktivitas operasional, verifikasi kelengkapan berkas, serta pemantauan alur dokumen masuk dan keluar.",
    percentage: 85,
    sort_order: 15,
  },
];

const DEFAULT_EXPERIENCES_SEED = [
  {
    period: "2022 — 2026",
    role: "S1 Teknologi Informasi",
    place: "ITSNU Pekalongan · IPK 3,66",
    description:
      "Menempuh pendidikan di bidang teknologi informasi dengan fokus pada sistem informasi, pengelolaan data, pengembangan aplikasi web, serta penerapan teknologi untuk mendukung proses kerja.",
    sort_order: 1,
  },
  {
    period: "Magang",
    role: "Web & UI Developer Intern",
    place: "Creatifa Multimedia",
    description:
      "Berkontribusi dalam pengembangan antarmuka web pengelolaan data pelanggan, penyesuaian tampilan halaman, serta dokumentasi kebutuhan fitur bersama tim.",
    sort_order: 2,
  },
  {
    period: "Sertifikasi",
    role: "Junior Web Developer & Graphic Designer",
    place: "LSP TIK & BBPVP Semarang",
    description:
      "Mengikuti pelatihan vokasi dan uji kompetensi di bidang pemrograman web terstruktur, pengelolaan basis data, serta penyusunan materi visual komunikasi.",
    sort_order: 3,
  },
];

const compressImageFile = (file, maxWidth = 1280, quality = 0.82) =>
  new Promise((resolve) => {
    if (
      !file ||
      !file.type?.startsWith("image/") ||
      file.type === "image/svg+xml"
    ) {
      resolve(file);
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const targetW = Math.round(img.width * scale);
      const targetH = Math.round(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^/.]+$/, "");
          resolve(new File([blob], `${baseName}.webp`, { type: "image/webp" }));
        },
        "image/webp",
        quality,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });

const formatApiError = (err, fallbackMsg) => {
  const data = err?.response?.data;
  if (data?.errors && typeof data.errors === "object") {
    const firstField = Object.values(data.errors)[0];
    if (Array.isArray(firstField) && firstField[0]) {
      return firstField[0];
    }
  }
  return data?.message || err?.message || fallbackMsg;
};

export default function Admin() {
  const [token, setToken] = useState(
    () => localStorage.getItem("admin_token") || "",
  );
  const [email, setEmail] = useState("admin@ahmadduwi.com");
  const [password, setPassword] = useState("password123");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState("skills");
  const [notice, setNotice] = useState("");

  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isSyncingBg, setIsSyncingBg] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncingOffice, setIsSyncingOffice] = useState(false);
  const [isSyncingExp, setIsSyncingExp] = useState(false);
  const [deletingIds, setDeletingIds] = useState(() => new Set());

  const [skills, setSkills] = useState(() => readCache(CACHE_KEYS.skills));
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL);
  const [editingSkillId, setEditingSkillId] = useState(null);

  const [certs, setCerts] = useState(() => readCache(CACHE_KEYS.certs));
  const [certForm, setCertForm] = useState(EMPTY_CERT);
  const [editingCertId, setEditingCertId] = useState(null);

  const [projects, setProjects] = useState(() =>
    readCache(CACHE_KEYS.projects),
  );
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [editingProjectId, setEditingProjectId] = useState(null);

  const [experiences, setExperiences] = useState(() =>
    readCache(CACHE_KEYS.experiences),
  );
  const [expForm, setExpForm] = useState(EMPTY_EXPERIENCE);
  const [editingExpId, setEditingExpId] = useState(null);

  const noticeTimerRef = useRef(null);
  const skillFileRef = useRef(null);
  const projectFileRef = useRef(null);
  const certFileRef = useRef(null);

  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token],
  );

  const forceReLogin = useCallback(() => {
    localStorage.removeItem("admin_token");
    setToken("");
    setAuthError("Sesi login telah berakhir. Silakan login kembali.");
  }, []);

  const handleRequestError = useCallback(
    (err, fallbackMsg) => {
      if (err?.response?.status === 401) {
        forceReLogin();
        return true;
      }
      alert(formatApiError(err, fallbackMsg));
      return false;
    },
    [forceReLogin],
  );

  const notify = useCallback((msg) => {
    setNotice(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(""), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const updateSkillsState = useCallback((updater) => {
    setSkills((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeCache(CACHE_KEYS.skills, next);
      return next;
    });
  }, []);

  const updateProjectsState = useCallback((updater) => {
    setProjects((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeCache(CACHE_KEYS.projects, next);
      return next;
    });
  }, []);

  const updateCertsState = useCallback((updater) => {
    setCerts((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeCache(CACHE_KEYS.certs, next);
      return next;
    });
  }, []);

  const updateExperiencesState = useCallback((updater) => {
    setExperiences((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeCache(CACHE_KEYS.experiences, next);
      return next;
    });
  }, []);

  const refreshSkills = useCallback(async () => {
    const res = await api.get("/skills", { timeout: 15000 });
    updateSkillsState(res.data?.data || res.data || []);
  }, [updateSkillsState]);

  const refreshProjects = useCallback(async () => {
    const res = await api.get("/projects", { timeout: 15000 });
    updateProjectsState(res.data?.data || res.data || []);
  }, [updateProjectsState]);

  const refreshCerts = useCallback(async () => {
    const res = await api.get("/certificates", { timeout: 15000 });
    updateCertsState(res.data?.data || res.data || []);
  }, [updateCertsState]);

  const refreshExperiences = useCallback(async () => {
    const res = await api.get("/experiences", { timeout: 15000 });
    updateExperiencesState(res.data?.data || res.data || []);
  }, [updateExperiencesState]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    let pending = 4;
    setIsSyncingBg(true);

    const markDone = () => {
      pending -= 1;
      if (active && pending <= 0) {
        setIsSyncingBg(false);
      }
    };

    api
      .get("/skills", { timeout: 15000 })
      .then((res) => {
        if (active) updateSkillsState(res.data?.data || res.data || []);
      })
      .catch(() => {})
      .finally(markDone);

    api
      .get("/projects", { timeout: 15000 })
      .then((res) => {
        if (active) updateProjectsState(res.data?.data || res.data || []);
      })
      .catch(() => {})
      .finally(markDone);

    api
      .get("/certificates", { timeout: 15000 })
      .then((res) => {
        if (active) updateCertsState(res.data?.data || res.data || []);
      })
      .catch(() => {})
      .finally(markDone);

    api
      .get("/experiences", { timeout: 15000 })
      .then((res) => {
        if (active) updateExperiencesState(res.data?.data || res.data || []);
      })
      .catch(() => {})
      .finally(markDone);

    return () => {
      active = false;
    };
  }, [
    token,
    updateSkillsState,
    updateProjectsState,
    updateCertsState,
    updateExperiencesState,
  ]);

  const missingOfficeSkills = useMemo(() => {
    const existingNames = new Set(
      skills.map((s) => (s.name || "").trim().toLowerCase()),
    );
    return DEFAULT_OFFICE_SKILLS_SEED.filter(
      (item) => !existingNames.has(item.name.toLowerCase()),
    );
  }, [skills]);

  const syncOfficeSkillsToDb = async () => {
    if (isSyncingOffice || missingOfficeSkills.length === 0) return;
    setIsSyncingOffice(true);
    let addedCount = 0;
    let lastErrorMsg = "";

    try {
      for (const item of missingOfficeSkills) {
        try {
          const res = await api.post(
            "/admin/skills",
            {
              name: item.name,
              icon: item.icon,
              description: item.description,
              percentage: Number(item.percentage),
              sort_order: Number(item.sort_order || 0),
            },
            { headers: authHeaders, timeout: 25000 },
          );
          const created = res.data?.data || res.data;
          if (created && created.id) {
            updateSkillsState((prev) => [...prev, created]);
          }
          addedCount += 1;
        } catch (err) {
          if (err?.response?.status === 401) {
            forceReLogin();
            return;
          }
          lastErrorMsg = formatApiError(err, "Gagal menambahkan skill.");
        }
      }

      if (addedCount > 0) {
        await refreshSkills();
        notify(`${addedCount} skill administrasi berhasil masuk ke database.`);
      } else if (lastErrorMsg) {
        alert(`Gagal menambahkan skill ke database:\n${lastErrorMsg}`);
      }
    } finally {
      setIsSyncingOffice(false);
    }
  };

  const syncExperiencesToDb = async () => {
    if (isSyncingExp || experiences.length > 0) return;
    setIsSyncingExp(true);
    let addedCount = 0;
    let lastErrorMsg = "";

    try {
      for (const item of DEFAULT_EXPERIENCES_SEED) {
        try {
          const res = await api.post("/admin/experiences", item, {
            headers: authHeaders,
            timeout: 25000,
          });
          const created = res.data?.data || res.data;
          if (created && created.id) {
            updateExperiencesState((prev) => [...prev, created]);
          }
          addedCount += 1;
        } catch (err) {
          if (err?.response?.status === 401) {
            forceReLogin();
            return;
          }
          lastErrorMsg = formatApiError(err, "Gagal menambahkan riwayat.");
        }
      }

      if (addedCount > 0) {
        await refreshExperiences();
        notify(`${addedCount} data riwayat berhasil masuk ke database.`);
      } else if (lastErrorMsg) {
        alert(`Gagal menambahkan riwayat ke database:\n${lastErrorMsg}`);
      }
    } finally {
      setIsSyncingExp(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isAuthLoading) return;
    setAuthError("");
    setIsAuthLoading(true);
    try {
      const res = await api.post(
        "/login",
        { email, password },
        { timeout: 25000 },
      );
      const newToken = res.data?.token || res.data?.access_token || "";
      if (!newToken) {
        setAuthError("Token autentikasi tidak diterima dari server.");
        return;
      }
      localStorage.setItem("admin_token", newToken);
      setToken(newToken);
    } catch (err) {
      setAuthError(
        formatApiError(err, "Login gagal. Pastikan server Laravel berjalan."),
      );
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = () => {
    api.post("/admin/logout", {}, { headers: authHeaders }).catch(() => {});
    localStorage.removeItem("admin_token");
    setToken("");
  };

  // === SKILLS ===
  const saveSkill = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);

    try {
      let savedRecord = null;

      if (skillForm.image) {
        const compressedLogo = await compressImageFile(
          skillForm.image,
          128,
          0.82,
        );
        const fd = new FormData();
        fd.append("name", skillForm.name);
        fd.append("icon", skillForm.icon || "code");
        fd.append("description", skillForm.description);
        fd.append("percentage", String(Number(skillForm.percentage)));
        fd.append("sort_order", String(Number(skillForm.sort_order || 0)));
        fd.append("image", compressedLogo);

        if (editingSkillId) {
          fd.append("_method", "PUT");
          const res = await api.post(`/admin/skills/${editingSkillId}`, fd, {
            headers: authHeaders,
            timeout: 45000,
          });
          savedRecord = res.data?.data || res.data;
          notify("Skill berhasil diperbarui.");
        } else {
          const res = await api.post("/admin/skills", fd, {
            headers: authHeaders,
            timeout: 45000,
          });
          savedRecord = res.data?.data || res.data;
          notify("Skill baru ditambahkan.");
        }
      } else {
        const payload = {
          icon: skillForm.icon || "code",
          name: skillForm.name,
          description: skillForm.description,
          percentage: Number(skillForm.percentage),
          sort_order: Number(skillForm.sort_order || 0),
        };

        if (editingSkillId) {
          const res = await api.put(
            `/admin/skills/${editingSkillId}`,
            payload,
            { headers: authHeaders, timeout: 30000 },
          );
          savedRecord = res.data?.data || res.data;
          notify("Skill berhasil diperbarui.");
        } else {
          const res = await api.post("/admin/skills", payload, {
            headers: authHeaders,
            timeout: 30000,
          });
          savedRecord = res.data?.data || res.data;
          notify("Skill baru ditambahkan.");
        }
      }

      if (savedRecord && savedRecord.id) {
        if (editingSkillId) {
          updateSkillsState((prev) =>
            prev.map((item) =>
              item.id === editingSkillId ? { ...item, ...savedRecord } : item,
            ),
          );
        } else {
          updateSkillsState((prev) => [...prev, savedRecord]);
        }
      } else {
        await refreshSkills();
      }

      setSkillForm(EMPTY_SKILL);
      setEditingSkillId(null);
      if (skillFileRef.current) skillFileRef.current.value = "";
    } catch (err) {
      handleRequestError(err, "Gagal menyimpan skill.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteSkill = async (id) => {
    if (deletingIds.has(id) || !confirm("Hapus skill ini?")) return;

    const snapshot = skills;
    setDeletingIds((prev) => new Set(prev).add(id));
    updateSkillsState((prev) => prev.filter((item) => item.id !== id));
    notify("Skill dihapus.");

    try {
      await api.delete(`/admin/skills/${id}`, {
        headers: authHeaders,
        timeout: 20000,
      });
    } catch (err) {
      updateSkillsState(snapshot);
      handleRequestError(err, "Gagal menghapus skill.");
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // === EXPERIENCES (RIWAYAT) ===
  const saveExperience = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);

    try {
      const payload = {
        period: expForm.period,
        role: expForm.role,
        place: expForm.place,
        description: expForm.description,
        sort_order: Number(expForm.sort_order || 0),
      };

      let savedRecord = null;
      if (editingExpId) {
        const res = await api.put(
          `/admin/experiences/${editingExpId}`,
          payload,
          { headers: authHeaders, timeout: 30000 },
        );
        savedRecord = res.data?.data || res.data;
        notify("Riwayat berhasil diperbarui.");
      } else {
        const res = await api.post("/admin/experiences", payload, {
          headers: authHeaders,
          timeout: 30000,
        });
        savedRecord = res.data?.data || res.data;
        notify("Riwayat baru ditambahkan.");
      }

      if (savedRecord && savedRecord.id) {
        if (editingExpId) {
          updateExperiencesState((prev) =>
            prev.map((item) =>
              item.id === editingExpId ? { ...item, ...savedRecord } : item,
            ),
          );
        } else {
          updateExperiencesState((prev) => [...prev, savedRecord]);
        }
      } else {
        await refreshExperiences();
      }

      setExpForm(EMPTY_EXPERIENCE);
      setEditingExpId(null);
    } catch (err) {
      handleRequestError(err, "Gagal menyimpan riwayat.");
    } finally {
      setIsSaving(false);
    }
  };

  const editExperience = (item) => {
    setEditingExpId(item.id);
    setExpForm({
      period: item.period || "",
      role: item.role || "",
      place: item.place || "",
      description: item.description || item.desc || "",
      sort_order: item.sort_order ?? 0,
    });
  };

  const deleteExperience = async (id) => {
    if (deletingIds.has(id) || !confirm("Hapus riwayat ini?")) return;

    const snapshot = experiences;
    setDeletingIds((prev) => new Set(prev).add(id));
    updateExperiencesState((prev) => prev.filter((item) => item.id !== id));
    notify("Riwayat dihapus.");

    try {
      await api.delete(`/admin/experiences/${id}`, {
        headers: authHeaders,
        timeout: 20000,
      });
    } catch (err) {
      updateExperiencesState(snapshot);
      handleRequestError(err, "Gagal menghapus riwayat.");
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // === CERTIFICATES ===
  const saveCertificate = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);

    try {
      const fd = new FormData();
      fd.append("title", certForm.title);
      fd.append("issuer", certForm.issuer);
      fd.append("issued_date", certForm.issued_date);
      fd.append("credential_id", certForm.credential_id || "");
      fd.append("credential_url", certForm.credential_url || "");
      fd.append("description", certForm.description || "");

      if (certForm.image) {
        const compressed = await compressImageFile(certForm.image, 1280, 0.82);
        fd.append("image", compressed);
      }

      let savedRecord = null;
      if (editingCertId) {
        fd.append("_method", "PUT");
        const res = await api.post(`/admin/certificates/${editingCertId}`, fd, {
          headers: authHeaders,
          timeout: 45000,
        });
        savedRecord = res.data?.data || res.data;
        notify("Sertifikat berhasil diperbarui.");
      } else {
        const res = await api.post("/admin/certificates", fd, {
          headers: authHeaders,
          timeout: 45000,
        });
        savedRecord = res.data?.data || res.data;
        notify("Sertifikat baru ditambahkan.");
      }

      if (savedRecord && savedRecord.id) {
        if (editingCertId) {
          updateCertsState((prev) =>
            prev.map((item) =>
              item.id === editingCertId ? { ...item, ...savedRecord } : item,
            ),
          );
        } else {
          updateCertsState((prev) => [savedRecord, ...prev]);
        }
      } else {
        await refreshCerts();
      }

      setCertForm(EMPTY_CERT);
      setEditingCertId(null);
      if (certFileRef.current) certFileRef.current.value = "";
    } catch (err) {
      handleRequestError(err, "Gagal menyimpan sertifikat.");
    } finally {
      setIsSaving(false);
    }
  };

  const editCertificate = (c) => {
    setEditingCertId(c.id);
    setCertForm({
      title: c.title,
      issuer: c.issuer,
      issued_date: c.issued_date,
      credential_id: c.credential_id || "",
      credential_url: c.credential_url || "",
      description: c.description || "",
      image: null,
    });
    if (certFileRef.current) certFileRef.current.value = "";
  };

  const deleteCertificate = async (id) => {
    if (deletingIds.has(id) || !confirm("Hapus sertifikat ini?")) return;

    const snapshot = certs;
    setDeletingIds((prev) => new Set(prev).add(id));
    updateCertsState((prev) => prev.filter((item) => item.id !== id));
    notify("Sertifikat dihapus.");

    try {
      await api.delete(`/admin/certificates/${id}`, {
        headers: authHeaders,
        timeout: 20000,
      });
    } catch (err) {
      updateCertsState(snapshot);
      handleRequestError(err, "Gagal menghapus sertifikat.");
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // === PROJECTS ===
  const saveProject = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);

    try {
      const fd = new FormData();
      fd.append("title", projectForm.title);
      fd.append("icon", projectForm.icon || "deployed_code");
      fd.append("summary", projectForm.summary);
      fd.append("description", projectForm.description || "");
      fd.append("tags", projectForm.tags || "");
      fd.append("live_url", projectForm.live_url || "");
      fd.append("repo_url", projectForm.repo_url || "");

      if (projectForm.image) {
        const compressed = await compressImageFile(
          projectForm.image,
          1280,
          0.82,
        );
        fd.append("image", compressed);
      }

      let savedRecord = null;
      if (editingProjectId) {
        fd.append("_method", "PUT");
        const res = await api.post(`/admin/projects/${editingProjectId}`, fd, {
          headers: authHeaders,
          timeout: 45000,
        });
        savedRecord = res.data?.data || res.data;
        notify("Project berhasil diperbarui.");
      } else {
        const res = await api.post("/admin/projects", fd, {
          headers: authHeaders,
          timeout: 45000,
        });
        savedRecord = res.data?.data || res.data;
        notify("Project baru ditambahkan.");
      }

      if (savedRecord && savedRecord.id) {
        if (editingProjectId) {
          updateProjectsState((prev) =>
            prev.map((item) =>
              item.id === editingProjectId ? { ...item, ...savedRecord } : item,
            ),
          );
        } else {
          updateProjectsState((prev) => [savedRecord, ...prev]);
        }
      } else {
        await refreshProjects();
      }

      setProjectForm(EMPTY_PROJECT);
      setEditingProjectId(null);
      if (projectFileRef.current) projectFileRef.current.value = "";
    } catch (err) {
      handleRequestError(err, "Gagal menyimpan project.");
    } finally {
      setIsSaving(false);
    }
  };

  const editProject = (p) => {
    setEditingProjectId(p.id);
    setProjectForm({
      title: p.title,
      icon: p.icon || "deployed_code",
      summary: p.summary,
      description: p.description || "",
      tags: Array.isArray(p.tags) ? p.tags.join(", ") : p.tags || "",
      live_url: p.live_url || "",
      repo_url: p.repo_url || "",
      image: null,
    });
    if (projectFileRef.current) projectFileRef.current.value = "";
  };

  const deleteProject = async (id) => {
    if (deletingIds.has(id) || !confirm("Hapus project ini?")) return;

    const snapshot = projects;
    setDeletingIds((prev) => new Set(prev).add(id));
    updateProjectsState((prev) => prev.filter((item) => item.id !== id));
    notify("Project dihapus.");

    try {
      await api.delete(`/admin/projects/${id}`, {
        headers: authHeaders,
        timeout: 20000,
      });
    } catch (err) {
      updateProjectsState(snapshot);
      handleRequestError(err, "Gagal menghapus project.");
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const tabCounts = useMemo(
    () => ({
      skills: skills.length,
      projects: projects.length,
      certs: certs.length,
      experiences: experiences.length,
    }),
    [skills.length, projects.length, certs.length, experiences.length],
  );

  if (!token) {
    return (
      <section
        className="s"
        style={{
          minHeight: "100svh",
          display: "grid",
          placeItems: "center",
          borderTop: "none",
        }}
      >
        <form
          className="c"
          onSubmit={handleLogin}
          style={{ width: "100%", maxWidth: 420 }}
        >
          <p className="mono mu">ADS PORTFOLIO</p>
          <h2 style={{ margin: "6px 0 20px" }}>Admin Login</h2>
          {authError && (
            <p style={{ color: "#ef4444", fontSize: 13.5 }}>{authError}</p>
          )}
          <div className="field">
            <label className="mono mu">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isAuthLoading}
              required
            />
          </div>
          <div className="field">
            <label className="mono mu">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isAuthLoading}
              required
            />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button type="submit" className="btn p" disabled={isAuthLoading}>
              {isAuthLoading ? "Memproses..." : "Masuk Dashboard"}
            </button>
            <a href="#/" className="btn">
              Kembali
            </a>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="s" style={{ minHeight: "100svh", borderTop: "none" }}>
      <div className="w">
        <div className="sh">
          <div>
            <p className="mono mu">CONTROL PANEL</p>
            <h2>Kelola Skills, Sertifikat, Projects &amp; Riwayat</h2>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <a href="#/" className="btn sm">
              Lihat Portofolio
            </a>
            <button onClick={handleLogout} className="btn sm danger">
              Logout
            </button>
          </div>
        </div>

        {notice && (
          <div
            className="c"
            style={{ marginBottom: 20, borderColor: "var(--ac)" }}
          >
            <span className="mono" style={{ color: "var(--ac)" }}>
              ✓ {notice}
            </span>
          </div>
        )}

        <div
          className="admin-tabs"
          style={{ flexWrap: "wrap", alignItems: "center" }}
        >
          <button
            type="button"
            className={`btn ${tab === "skills" ? "p" : ""}`}
            onClick={() => setTab("skills")}
          >
            Skills ({tabCounts.skills})
          </button>
          <button
            type="button"
            className={`btn ${tab === "projects" ? "p" : ""}`}
            onClick={() => setTab("projects")}
          >
            Projects ({tabCounts.projects})
          </button>
          <button
            type="button"
            className={`btn ${tab === "certs" ? "p" : ""}`}
            onClick={() => setTab("certs")}
          >
            Sertifikat ({tabCounts.certs})
          </button>
          <button
            type="button"
            className={`btn ${tab === "experiences" ? "p" : ""}`}
            onClick={() => setTab("experiences")}
          >
            Riwayat ({tabCounts.experiences})
          </button>
          {isSyncingBg && (
            <span className="mono mu" style={{ fontSize: 12, marginLeft: 6 }}>
              Menyinkronkan data...
            </span>
          )}
        </div>

        {/* === TAB SKILLS === */}
        {tab === "skills" && (
          <div className="ab">
            {!isSyncingBg && missingOfficeSkills.length > 0 && (
              <div
                className="c"
                style={{
                  marginBottom: 18,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                  borderColor: "rgba(132, 204, 22, 0.35)",
                }}
              >
                <div>
                  <strong>
                    {missingOfficeSkills.length} Skill Administrasi Belum Ada di
                    Database
                  </strong>
                  <p
                    className="mu"
                    style={{ margin: "4px 0 0", fontSize: 12.5 }}
                  >
                    {missingOfficeSkills.map((s) => s.name).join(", ")}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn sm p"
                  disabled={isSyncingOffice}
                  onClick={syncOfficeSkillsToDb}
                >
                  {isSyncingOffice
                    ? "Menyinkronkan..."
                    : "Masukkan ke Database Sekarang"}
                </button>
              </div>
            )}

            <form className="c" onSubmit={saveSkill}>
              <h3 style={{ marginBottom: 16 }}>
                {editingSkillId ? "Edit Skill" : "Tambah Skill Baru"}
              </h3>
              <div className="field">
                <label className="mono mu">Nama Skill</label>
                <input
                  value={skillForm.name}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, name: e.target.value })
                  }
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Upload Logo Gambar (Opsional, Otomatis Dikompres)
                </label>
                <input
                  ref={skillFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  disabled={isSaving}
                  onChange={(e) =>
                    setSkillForm({
                      ...skillForm,
                      image: e.target.files?.[0] || null,
                    })
                  }
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Icon Cadangan (Material Symbol / URL)
                </label>
                <input
                  value={skillForm.icon}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, icon: e.target.value })
                  }
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">Deskripsi Singkat</label>
                <textarea
                  rows="2"
                  value={skillForm.description}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, description: e.target.value })
                  }
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Persentase ({skillForm.percentage}%)
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={skillForm.percentage}
                  disabled={isSaving}
                  onChange={(e) =>
                    setSkillForm({
                      ...skillForm,
                      percentage: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn p" disabled={isSaving}>
                  {isSaving
                    ? "Menyimpan..."
                    : editingSkillId
                      ? "Simpan"
                      : "Tambah Skill"}
                </button>
                {editingSkillId && (
                  <button
                    type="button"
                    className="btn"
                    disabled={isSaving}
                    onClick={() => {
                      setEditingSkillId(null);
                      setSkillForm(EMPTY_SKILL);
                      if (skillFileRef.current) skillFileRef.current.value = "";
                    }}
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="mt">
              {skills.map((s) => (
                <div
                  className="c"
                  key={s.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div>
                    <strong>{s.name}</strong>{" "}
                    <span className="mono mu">({s.percentage}%)</span>
                    <p
                      className="mu"
                      style={{ margin: "4px 0 0", fontSize: 13 }}
                    >
                      {s.description}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => {
                        setEditingSkillId(s.id);
                        setSkillForm({
                          icon: s.icon,
                          name: s.name,
                          description: s.description,
                          percentage: s.percentage,
                          sort_order: s.sort_order,
                          image: null,
                        });
                        if (skillFileRef.current)
                          skillFileRef.current.value = "";
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn sm danger"
                      disabled={deletingIds.has(s.id)}
                      onClick={() => deleteSkill(s.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAB PROJECTS === */}
        {tab === "projects" && (
          <div className="ab">
            <form className="c" onSubmit={saveProject}>
              <h3 style={{ marginBottom: 16 }}>
                {editingProjectId ? "Edit Project" : "Tambah Project Baru"}
              </h3>
              <div className="field">
                <label className="mono mu">Judul Project</label>
                <input
                  value={projectForm.title}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, title: e.target.value })
                  }
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Icon Cadangan (Material Symbols)
                </label>
                <input
                  value={projectForm.icon}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, icon: e.target.value })
                  }
                  placeholder="dashboard / rocket_launch / public"
                  disabled={isSaving}
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Ringkasan Singkat (Tampil di Card)
                </label>
                <textarea
                  rows="2"
                  value={projectForm.summary}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, summary: e.target.value })
                  }
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Deskripsi Lengkap (Tampil di Halaman Detail)
                </label>
                <textarea
                  rows="4"
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      description: e.target.value,
                    })
                  }
                  disabled={isSaving}
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Tech Stack (Pisahkan dengan koma)
                </label>
                <input
                  value={projectForm.tags}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, tags: e.target.value })
                  }
                  placeholder="Laravel 12, React, MySQL, Tailwind"
                  disabled={isSaving}
                />
              </div>
              <div className="field">
                <label className="mono mu">Live Demo URL (Opsional)</label>
                <input
                  type="url"
                  value={projectForm.live_url}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, live_url: e.target.value })
                  }
                  disabled={isSaving}
                />
              </div>
              <div className="field">
                <label className="mono mu">Repository URL (Opsional)</label>
                <input
                  type="url"
                  value={projectForm.repo_url}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, repo_url: e.target.value })
                  }
                  disabled={isSaving}
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Screenshot / Preview Gambar (Otomatis Dikompres)
                </label>
                <input
                  ref={projectFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={isSaving}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      image: e.target.files?.[0] || null,
                    })
                  }
                />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn p" disabled={isSaving}>
                  {isSaving
                    ? "Mengunggah & Menyimpan..."
                    : editingProjectId
                      ? "Simpan Perubahan"
                      : "Tambah Project"}
                </button>
                {editingProjectId && (
                  <button
                    type="button"
                    className="btn"
                    disabled={isSaving}
                    onClick={() => {
                      setEditingProjectId(null);
                      setProjectForm(EMPTY_PROJECT);
                      if (projectFileRef.current)
                        projectFileRef.current.value = "";
                    }}
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="mt">
              {projects.map((p) => (
                <div
                  className="c"
                  key={p.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div>
                    <strong>{p.title}</strong>
                    <p
                      className="mu"
                      style={{ margin: "4px 0 0", fontSize: 13 }}
                    >
                      {p.summary}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <a className="btn sm" href={`#/projects/${p.id}`}>
                      Detail
                    </a>
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => editProject(p)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn sm danger"
                      disabled={deletingIds.has(p.id)}
                      onClick={() => deleteProject(p.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAB CERTIFICATES === */}
        {tab === "certs" && (
          <div className="ab">
            <form className="c" onSubmit={saveCertificate}>
              <h3 style={{ marginBottom: 16 }}>
                {editingCertId ? "Edit Sertifikat" : "Tambah Sertifikat Baru"}
              </h3>
              <div className="field">
                <label className="mono mu">Judul Sertifikat</label>
                <input
                  value={certForm.title}
                  onChange={(e) =>
                    setCertForm({ ...certForm, title: e.target.value })
                  }
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">Penerbit / Penyelenggara</label>
                <input
                  value={certForm.issuer}
                  onChange={(e) =>
                    setCertForm({ ...certForm, issuer: e.target.value })
                  }
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">Tanggal Terbit</label>
                <input
                  type="date"
                  value={certForm.issued_date}
                  onChange={(e) =>
                    setCertForm({ ...certForm, issued_date: e.target.value })
                  }
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">ID Kredensial (Opsional)</label>
                <input
                  value={certForm.credential_id}
                  onChange={(e) =>
                    setCertForm({ ...certForm, credential_id: e.target.value })
                  }
                  disabled={isSaving}
                />
              </div>
              <div className="field">
                <label className="mono mu">Link Verifikasi (Opsional)</label>
                <input
                  type="url"
                  value={certForm.credential_url}
                  onChange={(e) =>
                    setCertForm({ ...certForm, credential_url: e.target.value })
                  }
                  disabled={isSaving}
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Detail Kompetensi (Tampil di Halaman Detail)
                </label>
                <textarea
                  rows="3"
                  value={certForm.description}
                  onChange={(e) =>
                    setCertForm({ ...certForm, description: e.target.value })
                  }
                  disabled={isSaving}
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Foto / Scan Sertifikat (Otomatis Dikompres)
                </label>
                <input
                  ref={certFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={isSaving}
                  onChange={(e) =>
                    setCertForm({
                      ...certForm,
                      image: e.target.files?.[0] || null,
                    })
                  }
                />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn p" disabled={isSaving}>
                  {isSaving
                    ? "Mengunggah & Menyimpan..."
                    : editingCertId
                      ? "Simpan Perubahan"
                      : "Upload Sertifikat"}
                </button>
                {editingCertId && (
                  <button
                    type="button"
                    className="btn"
                    disabled={isSaving}
                    onClick={() => {
                      setEditingCertId(null);
                      setCertForm(EMPTY_CERT);
                      if (certFileRef.current) certFileRef.current.value = "";
                    }}
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="mt">
              {certs.map((c) => (
                <div
                  className="c"
                  key={c.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div>
                    <strong>{c.title}</strong>
                    <p className="mono mu" style={{ margin: "4px 0 0" }}>
                      {c.issuer} · {c.issued_date}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <a className="btn sm" href={`#/certificates/${c.id}`}>
                      Detail
                    </a>
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => editCertificate(c)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn sm danger"
                      disabled={deletingIds.has(c.id)}
                      onClick={() => deleteCertificate(c.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAB EXPERIENCES (RIWAYAT) === */}
        {tab === "experiences" && (
          <div className="ab">
            {!isSyncingBg && experiences.length === 0 && (
              <div
                className="c"
                style={{
                  marginBottom: 18,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                  borderColor: "rgba(132, 204, 22, 0.35)",
                }}
              >
                <div>
                  <strong>Data Riwayat di Database Masih Kosong</strong>
                  <p
                    className="mu"
                    style={{ margin: "4px 0 0", fontSize: 12.5 }}
                  >
                    Masukkan 3 data riwayat pendidikan &amp; pengalaman awal ke
                    database.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn sm p"
                  disabled={isSyncingExp}
                  onClick={syncExperiencesToDb}
                >
                  {isSyncingExp
                    ? "Menyinkronkan..."
                    : "Masukkan 3 Riwayat Awal ke Database"}
                </button>
              </div>
            )}

            <form className="c" onSubmit={saveExperience}>
              <h3 style={{ marginBottom: 16 }}>
                {editingExpId ? "Edit Riwayat" : "Tambah Riwayat Baru"}
              </h3>
              <div className="field">
                <label className="mono mu">
                  Periode / Label (Contoh: 2022 — 2026 / Magang / Sertifikasi)
                </label>
                <input
                  value={expForm.period}
                  onChange={(e) =>
                    setExpForm({ ...expForm, period: e.target.value })
                  }
                  placeholder="2022 — 2026"
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Judul / Posisi / Pendidikan (Role)
                </label>
                <input
                  value={expForm.role}
                  onChange={(e) =>
                    setExpForm({ ...expForm, role: e.target.value })
                  }
                  placeholder="S1 Teknologi Informasi / Web Developer"
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">
                  Instansi / Perusahaan / Kampus
                </label>
                <input
                  value={expForm.place}
                  onChange={(e) =>
                    setExpForm({ ...expForm, place: e.target.value })
                  }
                  placeholder="ITSNU Pekalongan · IPK 3,66"
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">Deskripsi Singkat</label>
                <textarea
                  rows="3"
                  value={expForm.description}
                  onChange={(e) =>
                    setExpForm({ ...expForm, description: e.target.value })
                  }
                  disabled={isSaving}
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">Urutan Tampil (Angka)</label>
                <input
                  type="number"
                  min="0"
                  value={expForm.sort_order}
                  onChange={(e) =>
                    setExpForm({
                      ...expForm,
                      sort_order: Number(e.target.value),
                    })
                  }
                  disabled={isSaving}
                />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn p" disabled={isSaving}>
                  {isSaving
                    ? "Menyimpan..."
                    : editingExpId
                      ? "Simpan Perubahan"
                      : "Tambah Riwayat"}
                </button>
                {editingExpId && (
                  <button
                    type="button"
                    className="btn"
                    disabled={isSaving}
                    onClick={() => {
                      setEditingExpId(null);
                      setExpForm(EMPTY_EXPERIENCE);
                    }}
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="mt">
              {experiences.map((item) => (
                <div
                  className="c"
                  key={item.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div>
                    <span
                      className="mono"
                      style={{ fontSize: 11.5, color: "var(--ac)" }}
                    >
                      {item.period}
                    </span>
                    <div style={{ marginTop: 2 }}>
                      <strong>{item.role}</strong>{" "}
                      <span className="mono mu">· {item.place}</span>
                    </div>
                    <p
                      className="mu"
                      style={{ margin: "4px 0 0", fontSize: 13 }}
                    >
                      {item.description || item.desc}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => editExperience(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn sm danger"
                      disabled={deletingIds.has(item.id)}
                      onClick={() => deleteExperience(item.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}