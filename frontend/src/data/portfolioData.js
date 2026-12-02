export const DEFAULT_PROGRAMMING_SKILLS = [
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

export const ADMIN_OFFICE_SKILLS = [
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

export const EXPERIENCE = [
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

export const STORY_CHAPTERS = [
  { href: "#hero", label: "Beranda" },
  { href: "#about", label: "Tentang" },
  { href: "#skills", label: "Keahlian" },
  { href: "#certificates", label: "Sertifikasi" },
  { href: "#projects", label: "Proyek" },
  { href: "#experience", label: "Pengalaman" },
  { href: "#contact", label: "Kontak" },
];

export const detectSkillCategory = (skill) => {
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