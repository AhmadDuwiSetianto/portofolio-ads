import { useEffect, useMemo, useRef, useState } from "react";

export default function ConcaveCarousel({
  items = [],
  onItemClick,
  autoPlay = true,
  autoPlayInterval = 3600,
  isMobile = false,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const dragStartX = useRef(null);
  const draggedRef = useRef(false);

  const count = items.length;

  useEffect(() => {
    if (count > 0 && activeIndex >= count) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  useEffect(() => {
    if (!autoPlay || isPaused || count <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlay, isPaused, count, autoPlayInterval]);

  const goPrev = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    draggedRef.current = false;
  };

  const handlePointerMove = (e) => {
    if (dragStartX.current === null) return;
    const currentX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    if (Math.abs(currentX - dragStartX.current) > 10) {
      draggedRef.current = true;
    }
  };

  const handlePointerUp = (e) => {
    if (dragStartX.current === null) return;
    const endX = e.clientX ?? e.changedTouches?.[0]?.clientX ?? 0;
    const diff = endX - dragStartX.current;
    dragStartX.current = null;

    if (Math.abs(diff) > 36) {
      if (diff < 0) goNext();
      else goPrev();
    }
  };

  const getSignedOffset = (index) => {
    let diff = index - activeIndex;
    if (count > 1) {
      const half = count / 2;
      if (diff > half) diff -= count;
      if (diff < -half) diff += count;
    }
    return diff;
  };

  const cardWidth = isMobile ? 250 : 340;
  const cardHeight = isMobile ? 310 : 370;
  const angleStep = isMobile ? 28 : 26;
  const radius = isMobile ? 480 : 680;

  const activeItem = useMemo(
    () => items[activeIndex] || null,
    [items, activeIndex],
  );

  if (count === 0) return null;

  return (
    <div
      className="concave-carousel-root"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="concave-stage"
        style={{ height: cardHeight + 36 }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartX.current = null;
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Galeri Sertifikat Concave"
      >
        <div
          className="concave-ring"
          style={{
            width: cardWidth,
            height: cardHeight,
          }}
        >
          {items.map((item, idx) => {
            const offset = getSignedOffset(idx);
            const absOffset = Math.abs(offset);
            const isVisible = absOffset <= 2.5;
            const isCenter = offset === 0;

            const thetaDeg = offset * angleStep;
            const thetaRad = (thetaDeg * Math.PI) / 180;
            const translateX = Math.sin(thetaRad) * radius;
            const translateZ = (1 - Math.cos(thetaRad)) * (radius * 0.62);
            const rotateY = -thetaDeg * 0.92;
            const scale = isCenter ? 1 : Math.max(0.84, 1 - absOffset * 0.06);
            const opacity = !isVisible
              ? 0
              : isCenter
                ? 1
                : Math.max(0.45, 0.88 - absOffset * 0.22);

            return (
              <div
                key={item.id ?? idx}
                className={`concave-card ${isCenter ? "is-center" : ""}`}
                style={{
                  width: cardWidth,
                  height: cardHeight,
                  transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex: 20 - Math.round(absOffset * 4),
                  pointerEvents: isVisible ? "auto" : "none",
                }}
                onClick={() => {
                  if (draggedRef.current) return;
                  if (!isCenter) {
                    setActiveIndex(idx);
                  } else if (onItemClick) {
                    onItemClick(item);
                  }
                }}
              >
                <div className="concave-card-media">
                  <span className="concave-card-badge">
                    {item.issuer || "Sertifikasi"}
                  </span>

                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      draggable={false}
                      loading="lazy"
                    />
                  ) : (
                    <div className="concave-card-fallback">
                      <span
                        className="ms"
                        style={{
                          fontSize: 38,
                          color: "var(--lime)",
                          marginBottom: 10,
                        }}
                        aria-hidden="true"
                      >
                        workspace_premium
                      </span>
                      <span className="mono" style={{ fontSize: 11 }}>
                        SERTIFIKAT KOMPETENSI
                      </span>
                    </div>
                  )}
                </div>

                <div className="concave-card-body">
                  <div>
                    {item.issued_date && (
                      <span className="concave-card-date mono">
                        {item.issued_date}
                      </span>
                    )}
                    <h3 className="concave-card-title">{item.title}</h3>
                  </div>

                  <div className="concave-card-footer">
                    <span className="mu">
                      {isCenter ? "Klik untuk detail" : "Geser / pilih kartu"}
                    </span>
                    <span
                      className="ms"
                      style={{
                        fontSize: 17,
                        color: isCenter ? "var(--lime)" : "var(--mu)",
                      }}
                      aria-hidden="true"
                    >
                      arrow_outward
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="concave-controls">
        <button
          type="button"
          className="concave-nav-btn"
          onClick={goPrev}
          aria-label="Sertifikat sebelumnya"
        >
          <span className="ms" style={{ fontSize: 18 }}>
            chevron_left
          </span>
        </button>

        <div className="concave-dots" role="tablist" aria-label="Pilih sertifikat">
          {items.map((item, idx) => (
            <button
              key={item.id ?? idx}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={item.title}
              className={`concave-dot ${idx === activeIndex ? "active" : ""}`}
              onClick={() => setActiveIndex(idx)}
            />
          ))}
        </div>

        <button
          type="button"
          className="concave-nav-btn"
          onClick={goNext}
          aria-label="Sertifikat berikutnya"
        >
          <span className="ms" style={{ fontSize: 18 }}>
            chevron_right
          </span>
        </button>
      </div>

      {activeItem && (
        <p className="concave-caption mu">
          Geser kartu atau klik sertifikat aktif untuk membuka pratinjau penuh
        </p>
      )}
    </div>
  );
}