import { useState } from "react";
import "./AccordionGallery.css";

export default function AccordionGallery({
  items = [],
  defaultIndex = 0,
  expandRatio = 0.52,
  trigger = "hover",
  onItemClick,
}) {
  const [activeIndex, setActiveIndex] = useState(
    Math.min(defaultIndex, Math.max(0, items.length - 1))
  );

  if (!items.length) return null;

  const inactiveFlex =
    items.length > 1 ? (1 - expandRatio) / (items.length - 1) : 1;

  const handleActivate = (idx) => {
    setActiveIndex(idx);
  };

  return (
    <div className="acc-gallery" role="list">
      {items.map((item, idx) => {
        const isActive = idx === activeIndex;
        const flexGrow = isActive ? expandRatio : inactiveFlex;
        const subtitle = item.meta || (item.date ? `Issued ${item.date}` : "");

        return (
          <div
            key={item.id ?? idx}
            role="listitem"
            tabIndex={0}
            className={`acc-panel ${isActive ? "is-active" : ""}`}
            style={{ flex: `${flexGrow} 1 0%` }}
            onMouseEnter={() => {
              if (trigger === "hover") handleActivate(idx);
            }}
            onFocus={() => handleActivate(idx)}
            onClick={() => {
              if (trigger === "click" && !isActive) {
                handleActivate(idx);
                return;
              }
              if (onItemClick) {
                onItemClick(item, idx);
              } else if (item.link && item.link !== "#") {
                window.location.hash = item.link;
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (onItemClick) onItemClick(item, idx);
                else if (item.link && item.link !== "#") window.location.hash = item.link;
              }
            }}
          >
            <img
              src={item.image}
              alt={item.label}
              className="acc-panel__img"
              loading="lazy"
            />
            <div className="acc-panel__scrim" />

            <div className="acc-panel__content">
              {item.issuer && (
                <span className="acc-panel__badge mono">{item.issuer}</span>
              )}
              <h4 className="acc-panel__label">{item.label}</h4>
              {subtitle && (
                <p className="acc-panel__meta mono">
                  {subtitle} · Klik untuk detail ↗
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}