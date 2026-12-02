const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "https://portofolio-ads-api.wasmer.app/api"
).replace(/\/api\/?$/, "");

export const resolveAssetUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }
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

export const extractMediaUrl = (record, extraKeys = []) => {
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

export const isImagePathLike = (val) => {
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

export const resolveSkillLogoUrl = (skill) => {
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