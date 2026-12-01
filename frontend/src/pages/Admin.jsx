import { useEffect, useState } from "react";
import api from "../api";

const EMPTY_SKILL = {
  icon: "code",
  name: "",
  description: "",
  percentage: 85,
  sort_order: 0,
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

export default function Admin() {
  const [token, setToken] = useState(
    () => localStorage.getItem("admin_token") || "",
  );
  const [email, setEmail] = useState("admin@ahmadduwi.com");
  const [password, setPassword] = useState("password123");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState("skills");
  const [notice, setNotice] = useState("");

  const [skills, setSkills] = useState([]);
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL);
  const [editingSkillId, setEditingSkillId] = useState(null);

  const [certs, setCerts] = useState([]);
  const [certForm, setCertForm] = useState(EMPTY_CERT);
  const [editingCertId, setEditingCertId] = useState(null);

  const [projects, setProjects] = useState([]);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [editingProjectId, setEditingProjectId] = useState(null);

  const loadData = async () => {
    try {
      const [sRes, cRes, pRes] = await Promise.all([
        api.get("/skills"),
        api.get("/certificates"),
        api.get("/projects"),
      ]);
      setSkills(sRes.data.data || []);
      setCerts(cRes.data.data || []);
      setProjects(pRes.data.data || []);
    } catch (err) {
      console.error("Gagal memuat data API:", err);
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const notify = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2800);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await api.post("/login", { email, password });
      localStorage.setItem("admin_token", res.data.token);
      setToken(res.data.token);
    } catch (err) {
      setAuthError(
        err.response?.data?.message ||
          "Login gagal. Pastikan server Laravel berjalan.",
      );
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/admin/logout");
    } catch {}
    localStorage.removeItem("admin_token");
    setToken("");
  };

  // === SKILLS ===
  const saveSkill = async (e) => {
    e.preventDefault();
    try {
      if (editingSkillId) {
        await api.put(`/admin/skills/${editingSkillId}`, skillForm);
        notify("Skill berhasil diperbarui.");
      } else {
        await api.post("/admin/skills", skillForm);
        notify("Skill baru ditambahkan.");
      }
      setSkillForm(EMPTY_SKILL);
      setEditingSkillId(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menyimpan skill.");
    }
  };

  const deleteSkill = async (id) => {
    if (!confirm("Hapus skill ini?")) return;
    await api.delete(`/admin/skills/${id}`);
    notify("Skill dihapus.");
    loadData();
  };

  // === CERTIFICATES ===
  const saveCertificate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("title", certForm.title);
    fd.append("issuer", certForm.issuer);
    fd.append("issued_date", certForm.issued_date);
    fd.append("credential_id", certForm.credential_id || "");
    fd.append("credential_url", certForm.credential_url || "");
    fd.append("description", certForm.description || "");
    if (certForm.image) fd.append("image", certForm.image);

    try {
      if (editingCertId) {
        fd.append("_method", "PUT");
        await api.post(`/admin/certificates/${editingCertId}`, fd);
        notify("Sertifikat berhasil diperbarui.");
      } else {
        await api.post("/admin/certificates", fd);
        notify("Sertifikat baru ditambahkan.");
      }
      setCertForm(EMPTY_CERT);
      setEditingCertId(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menyimpan sertifikat.");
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
  };

  const deleteCertificate = async (id) => {
    if (!confirm("Hapus sertifikat ini?")) return;
    await api.delete(`/admin/certificates/${id}`);
    notify("Sertifikat dihapus.");
    loadData();
  };

  // === PROJECTS ===
  const saveProject = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("title", projectForm.title);
    fd.append("icon", projectForm.icon || "deployed_code");
    fd.append("summary", projectForm.summary);
    fd.append("description", projectForm.description || "");
    fd.append("tags", projectForm.tags || "");
    fd.append("live_url", projectForm.live_url || "");
    fd.append("repo_url", projectForm.repo_url || "");
    if (projectForm.image) fd.append("image", projectForm.image);

    try {
      if (editingProjectId) {
        fd.append("_method", "PUT");
        await api.post(`/admin/projects/${editingProjectId}`, fd);
        notify("Project berhasil diperbarui.");
      } else {
        await api.post("/admin/projects", fd);
        notify("Project baru ditambahkan.");
      }
      setProjectForm(EMPTY_PROJECT);
      setEditingProjectId(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menyimpan project.");
    }
  };

  const editProject = (p) => {
    setEditingProjectId(p.id);
    setProjectForm({
      title: p.title,
      icon: p.icon || "deployed_code",
      summary: p.summary,
      description: p.description || "",
      tags: Array.isArray(p.tags) ? p.tags.join(", ") : "",
      live_url: p.live_url || "",
      repo_url: p.repo_url || "",
      image: null,
    });
  };

  const deleteProject = async (id) => {
    if (!confirm("Hapus project ini?")) return;
    await api.delete(`/admin/projects/${id}`);
    notify("Project dihapus.");
    loadData();
  };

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
              required
            />
          </div>
          <div className="field">
            <label className="mono mu">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button type="submit" className="btn p">
              Masuk Dashboard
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
            <h2>Kelola Skills, Sertifikat &amp; Projects</h2>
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

        <div className="admin-tabs" style={{ flexWrap: "wrap" }}>
          <button
            className={`btn ${tab === "skills" ? "p" : ""}`}
            onClick={() => setTab("skills")}
          >
            Skills ({skills.length})
          </button>
          <button
            className={`btn ${tab === "projects" ? "p" : ""}`}
            onClick={() => setTab("projects")}
          >
            Projects ({projects.length})
          </button>
          <button
            className={`btn ${tab === "certs" ? "p" : ""}`}
            onClick={() => setTab("certs")}
          >
            Sertifikat ({certs.length})
          </button>
        </div>

        {tab === "skills" && (
          <div className="ab">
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
                  required
                />
              </div>
              <div className="field">
                <label className="mono mu">Material Symbol Icon</label>
                <input
                  value={skillForm.icon}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, icon: e.target.value })
                  }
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
                  onChange={(e) =>
                    setSkillForm({
                      ...skillForm,
                      percentage: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn p">
                  {editingSkillId ? "Simpan" : "Tambah Skill"}
                </button>
                {editingSkillId && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setEditingSkillId(null);
                      setSkillForm(EMPTY_SKILL);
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
                      className="btn sm"
                      onClick={() => {
                        setEditingSkillId(s.id);
                        setSkillForm({
                          icon: s.icon,
                          name: s.name,
                          description: s.description,
                          percentage: s.percentage,
                          sort_order: s.sort_order,
                        });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn sm danger"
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
                />
              </div>
              <div className="field">
                <label className="mono mu">Screenshot / Preview Gambar</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      image: e.target.files?.[0] || null,
                    })
                  }
                />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn p">
                  {editingProjectId ? "Simpan Perubahan" : "Tambah Project"}
                </button>
                {editingProjectId && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setEditingProjectId(null);
                      setProjectForm(EMPTY_PROJECT);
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
                    <button className="btn sm" onClick={() => editProject(p)}>
                      Edit
                    </button>
                    <button
                      className="btn sm danger"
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
                />
              </div>
              <div className="field">
                <label className="mono mu">Foto / Scan Sertifikat</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) =>
                    setCertForm({
                      ...certForm,
                      image: e.target.files?.[0] || null,
                    })
                  }
                />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn p">
                  {editingCertId ? "Simpan Perubahan" : "Upload Sertifikat"}
                </button>
                {editingCertId && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setEditingCertId(null);
                      setCertForm(EMPTY_CERT);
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
                      className="btn sm"
                      onClick={() => editCertificate(c)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn sm danger"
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
      </div>
    </section>
  );
}
