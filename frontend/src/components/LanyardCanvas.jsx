import { useEffect, useRef } from "react";
import * as THREE from "three";

const PHOTO_URL = "/profile.png";

export default function LanyardCanvas({ heroRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const hero = heroRef.current;
    const cv = canvasRef.current;
    if (!hero || !cv) return;

    const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const R = new THREE.WebGLRenderer({
      canvas: cv,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    R.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.12;

    const S = new THREE.Scene();
    const C = new THREE.PerspectiveCamera(35, 1, 0.1, 50);

    const N = 10,
      SEG = 0.2,
      CL = 1.7,
      CH = 1.94,
      CW = 1.38,
      STW = 0.22,
      TILE = 0.9,
      SP = 0.55;

    const anchor = new THREE.Vector3();
    const targetAnchor = new THREE.Vector3();
    const P = [];
    const Q = [];
    for (let i = 0; i <= N + 1; i++) {
      P.push(new THREE.Vector3());
      Q.push(new THREE.Vector3());
    }

    function tex(w, h, fn) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      fn(c.getContext("2d"), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }

    const rr = (x, a, b, w, h, r) => {
      x.beginPath();
      x.roundRect(a, b, w, h, r);
    };

    const envTex = tex(512, 256, (x, w, h) => {
      const bg = x.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#0b0f17");
      bg.addColorStop(0.35, "#1e293b");
      bg.addColorStop(0.5, "#ecfccb");
      bg.addColorStop(0.65, "#1f2937");
      bg.addColorStop(1, "#090d14");
      x.fillStyle = bg;
      x.fillRect(0, 0, w, h);

      x.save();
      x.translate(w * 0.5, h * 0.5);
      x.rotate(-0.42);
      const beam = x.createLinearGradient(-w, 0, w, 0);
      beam.addColorStop(0, "rgba(255,255,255,0)");
      beam.addColorStop(0.45, "rgba(132,204,22,0.38)");
      beam.addColorStop(0.5, "rgba(255,255,255,0.92)");
      beam.addColorStop(0.55, "rgba(198,248,6,0.42)");
      beam.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = beam;
      x.fillRect(-w, -h, w * 2, h * 2);
      x.restore();
    });
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    S.environment = envTex;

    // Tali / Kalung Lanyard Tema Dark Carbon + Electric Lime
    const st = tex(640, 128, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#18202c");
      g.addColorStop(0.5, "#0f141d");
      g.addColorStop(1, "#18202c");
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);

      // Tekstur garis anyaman halus
      x.strokeStyle = "rgba(255, 255, 255, 0.045)";
      x.lineWidth = 2;
      for (let i = -h; i < w + h; i += 14) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i + h, h);
        x.stroke();
      }

      // List tepi Electric Lime menyala
      x.fillStyle = "#c6f806";
      x.fillRect(0, 7, w, 4);
      x.fillRect(0, h - 11, w, 4);

      // Garis dalam tipis
      x.fillStyle = "rgba(198, 248, 6, 0.25)";
      x.fillRect(0, 16, w, 1.5);
      x.fillRect(0, h - 17.5, w, 1.5);

      // Tipografi pada kalung
      x.fillStyle = "#f8fafc";
      x.font = '700 30px "Space Grotesk",sans-serif';
      x.textBaseline = "middle";
      x.fillText("AHMAD DUWI SETIANTO", 20, h / 2 + 2);

      x.fillStyle = "#c6f806";
      x.font = '700 30px "Space Grotesk",sans-serif';
      x.fillText("✦  ADS", 460, h / 2 + 2);
    });
    st.wrapS = THREE.RepeatWrapping;

    const buildFrontTexture = (img = null) =>
      tex(680, 956, (x, w, h) => {
        x.save();

        rr(x, 0, 0, w, h, 46);
        x.clip();

        const frameGrad = x.createLinearGradient(0, 0, 0, h);
        frameGrad.addColorStop(0, "#1a2230");
        frameGrad.addColorStop(1, "#0d121a");
        x.fillStyle = frameGrad;
        x.fillRect(0, 0, w, h);

        // Lubang slot lanyard atas
        x.fillStyle = "#07090e";
        rr(x, w / 2 - 58, 22, 116, 22, 11);
        x.fill();
        x.strokeStyle = "rgba(198,248,6,0.35)";
        x.lineWidth = 2.5;
        x.stroke();

        const tx = 24;
        const ty = 62;
        const tw = w - 48;
        const th = 748;
        const tr = 34;

        x.save();
        rr(x, tx, ty, tw, th, tr);
        x.clip();

        const tileBg = x.createLinearGradient(tx, ty, tx + tw, ty + th);
        tileBg.addColorStop(0, "#1c2838");
        tileBg.addColorStop(0.55, "#111824");
        tileBg.addColorStop(1, "#0a0e16");
        x.fillStyle = tileBg;
        x.fillRect(tx, ty, tw, th);

        // Aksen cahaya Electric Lime & Emerald lembut
        const holoGrad = x.createLinearGradient(tx, ty, tx + tw, ty + th);
        holoGrad.addColorStop(0, "rgba(198, 248, 6, 0.16)");
        holoGrad.addColorStop(0.45, "rgba(16, 185, 129, 0.12)");
        holoGrad.addColorStop(1, "rgba(132, 204, 22, 0.18)");
        x.fillStyle = holoGrad;
        x.fillRect(tx, ty, tw, th);

        if (img && img.complete && img.naturalWidth > 0) {
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          const scale = Math.max(tw / iw, th / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          const dx = tx + (tw - dw) / 2;
          const dy = ty + (th - dh) * 0.25;
          x.drawImage(img, dx, dy, dw, dh);
        } else {
          x.fillStyle = "rgba(198,248,6,0.14)";
          x.font = '700 132px "Space Grotesk",sans-serif';
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText("ADS", tx + tw / 2, ty + th * 0.42);
        }

        // Badge kecil pojok kanan atas foto
        const badgeW = 168;
        const badgeH = 38;
        const badgeX = tx + tw - badgeW - 22;
        const badgeY = ty + 22;
        x.fillStyle = "rgba(10, 14, 22, 0.78)";
        rr(x, badgeX, badgeY, badgeW, badgeH, 19);
        x.fill();
        x.strokeStyle = "rgba(198, 248, 6, 0.45)";
        x.lineWidth = 1.8;
        x.stroke();

        x.fillStyle = "#c6f806";
        x.font = '600 18px "JetBrains Mono",monospace';
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText("ID · 2026", badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);

        const scrim = x.createLinearGradient(0, ty + th * 0.45, 0, ty + th);
        scrim.addColorStop(0, "rgba(0, 0, 0, 0)");
        scrim.addColorStop(0.45, "rgba(6, 9, 15, 0.52)");
        scrim.addColorStop(1, "rgba(6, 9, 15, 0.9)");
        x.fillStyle = scrim;
        x.fillRect(tx, ty, tw, th);

        x.textAlign = "left";
        x.textBaseline = "alphabetic";
        x.fillStyle = "#ffffff";
        x.font = '700 38px "Space Grotesk",sans-serif';
        x.fillText("Ahmad Duwi Setianto", tx + 32, ty + th - 68);

        x.fillStyle = "#c6f806";
        x.font = '500 24px "Space Grotesk",sans-serif';
        x.fillText(
          "S1 Teknologi Informasi · Web & Data",
          tx + 32,
          ty + th - 32,
        );

        x.restore();

        rr(x, tx, ty, tw, th, tr);
        x.strokeStyle = "rgba(198, 248, 6, 0.24)";
        x.lineWidth = 2;
        x.stroke();

        const fy = 882;
        const avatarR = 32;
        const avatarX = 68;

        x.save();
        x.beginPath();
        x.arc(avatarX, fy, avatarR, 0, Math.PI * 2);
        x.clip();
        x.fillStyle = "#1c2432";
        x.fillRect(avatarX - avatarR, fy - avatarR, avatarR * 2, avatarR * 2);
        if (img && img.complete && img.naturalWidth > 0) {
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          const scale = Math.max((avatarR * 2) / iw, (avatarR * 2) / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          x.drawImage(img, avatarX - dw / 2, fy - dh * 0.35, dw, dh);
        } else {
          x.fillStyle = "#c6f806";
          x.font = '700 20px "Space Grotesk",sans-serif';
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText("ADS", avatarX, fy + 1);
        }
        x.restore();

        x.beginPath();
        x.arc(avatarX, fy, avatarR, 0, Math.PI * 2);
        x.strokeStyle = "rgba(198, 248, 6, 0.45)";
        x.lineWidth = 2;
        x.stroke();

        x.textAlign = "left";
        x.textBaseline = "alphabetic";
        x.fillStyle = "#f4f4f5";
        x.font = '600 23px "Space Grotesk",sans-serif';
        x.fillText("setiantoahamad02@gmail.com", 114, fy - 4);

        x.fillStyle = "#c6f806";
        x.beginPath();
        x.arc(121, fy + 21, 6, 0, Math.PI * 2);
        x.fill();

        x.fillStyle = "rgba(244, 244, 245, 0.72)";
        x.font = '400 20px "Space Grotesk",sans-serif';
        x.fillText("Siap Bekerja", 136, fy + 27);

        const btnW = 158;
        const btnH = 58;
        const btnX = w - 26 - btnW;
        const btnY = fy - btnH / 2;

        x.fillStyle = "#c6f806";
        rr(x, btnX, btnY, btnW, btnH, 18);
        x.fill();

        x.fillStyle = "#0b0f17";
        x.font = '700 22px "Space Grotesk",sans-serif';
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText("Portofolio", btnX + btnW / 2, fy + 1);

        rr(x, 1, 1, w - 2, h - 2, 45);
        x.strokeStyle = "rgba(198, 248, 6, 0.28)";
        x.lineWidth = 2.5;
        x.stroke();

        x.restore();
      });

    const frontTex = buildFrontTexture(null);

    const backTex = tex(680, 956, (x, w, h) => {
      x.save();
      rr(x, 0, 0, w, h, 46);
      x.clip();

      const bg = x.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#171e2b");
      bg.addColorStop(1, "#0b0f17");
      x.fillStyle = bg;
      x.fillRect(0, 0, w, h);

      x.fillStyle = "#07090e";
      rr(x, w / 2 - 58, 22, 116, 22, 11);
      x.fill();
      x.strokeStyle = "rgba(198,248,6,0.35)";
      x.lineWidth = 2.5;
      x.stroke();

      x.strokeStyle = "rgba(198,248,6,0.06)";
      x.lineWidth = 2;
      for (let i = 40; i < w; i += 44) {
        x.beginPath();
        x.moveTo(i, 64);
        x.lineTo(i, h - 64);
        x.stroke();
      }
      for (let i = 64; i < h; i += 44) {
        x.beginPath();
        x.moveTo(40, i);
        x.lineTo(w - 40, i);
        x.stroke();
      }

      x.fillStyle = "#c6f806";
      x.textAlign = "center";
      x.font = '700 176px "Space Grotesk",sans-serif';
      x.fillText("ADS", w / 2, h / 2 + 44);

      x.fillStyle = "rgba(244,244,245,0.68)";
      x.font = '500 22px "JetBrains Mono",monospace';
      x.fillText("PEKALONGAN · UTC+7", w / 2, h - 74);

      rr(x, 1, 1, w - 2, h - 2, 45);
      x.strokeStyle = "rgba(198, 248, 6, 0.25)";
      x.lineWidth = 2.5;
      x.stroke();
      x.restore();
    });

    const strapM = new THREE.MeshStandardMaterial({
      map: st,
      side: THREE.DoubleSide,
      roughness: 0.52,
      metalness: 0.08,
    });
    const strapL = new THREE.MeshStandardMaterial({
      map: st,
      side: THREE.DoubleSide,
      roughness: 0.52,
      metalness: 0.08,
      depthFunc: THREE.AlwaysDepth,
    });
    S.add(new THREE.AmbientLight(0xffffff, 1.55));
    const dl = new THREE.DirectionalLight(0xffffff, 1.15);
    dl.position.set(-2, 3, 5);
    S.add(dl);

    const rimLight = new THREE.DirectionalLight(0xc6f806, 0.45);
    rimLight.position.set(3, -1, 3);
    S.add(rimLight);

    const frontM = new THREE.MeshPhysicalMaterial({
      map: frontTex,
      transparent: true,
      alphaTest: 0.02,
      roughness: 0.26,
      metalness: 0.06,
      clearcoat: 0.92,
      clearcoatRoughness: 0.14,
      iridescence: 0.68,
      iridescenceIOR: 1.45,
      iridescenceThicknessRange: [180, 520],
      envMapIntensity: 0.8,
    });

    const backM = new THREE.MeshPhysicalMaterial({
      map: backTex,
      transparent: true,
      alphaTest: 0.02,
      side: THREE.BackSide,
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.68,
      clearcoatRoughness: 0.2,
      iridescence: 0.4,
      envMapIntensity: 0.65,
    });

    if (PHOTO_URL) {
      const profileImg = new Image();
      profileImg.src = PHOTO_URL;
      profileImg.onload = () => {
        const updatedTex = buildFrontTexture(profileImg);
        if (frontM.map) frontM.map.dispose();
        frontM.map = updatedTex;
        frontM.needsUpdate = true;
      };
    }

    const M = N + 1,
      idx = [];
    for (let i = 0; i < M - 1; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const straps = [-1, 1].map((side) => {
      const pos = new Float32Array(M * 6),
        uv = new Float32Array(M * 4),
        nm = new Float32Array(M * 6);
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      sg.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      sg.setAttribute("normal", new THREE.BufferAttribute(nm, 3));
      sg.setIndex(idx);
      const m = new THREE.Mesh(sg, side < 0 ? strapL : strapM);
      m.renderOrder = side < 0 ? 2 : 1;
      m.frustumCulled = false;
      S.add(m);
      return { side, pos, uv, nm, sg };
    });

    const card = new THREE.Group();
    S.add(card);
    const metal = new THREE.MeshBasicMaterial({
      map: tex(8, 64, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#d4d8e2");
        g.addColorStop(0.5, "#64748b");
        g.addColorStop(1, "#1e293b");
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      }),
    });
    const crimp = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.13, 0.08),
      metal,
    );
    crimp.position.y = 0.01;
    card.add(crimp);

    const pl = new THREE.PlaneGeometry(CW, CH),
      cy0 = -CH / 2 - 0.1;
    const f = new THREE.Mesh(pl, frontM);
    f.position.set(0, cy0, 0.008);
    card.add(f);
    const b = new THREE.Mesh(pl, backM);
    b.position.set(0, cy0, -0.008);
    card.add(b);
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(CW - 0.08, CH - 0.08, 0.014),
      new THREE.MeshBasicMaterial({ color: 0x0f141e }),
    );
    core.position.set(0, cy0, 0);
    card.add(core);
    card.traverse((o) => {
      o.renderOrder = 3;
    });

    let dropStartOffset = 4.2;
    let isInitialized = false;
    const mountTime = performance.now();
    const DROP_DURATION = 1.05;

    const layout = () => {
      const w = Math.max(hero.clientWidth, 320);
      const h = Math.max(hero.clientHeight, 560);
      const wide = w >= 1024;
      const mobileScreen = w <= 860;

      R.setSize(w, h, false);
      C.aspect = w / h;
      C.position.z = wide ? 7.6 : mobileScreen ? 11.4 : 9.8;
      C.updateProjectionMatrix();

      const hh = Math.tan((17.5 * Math.PI) / 180) * C.position.z;
      const hw = hh * C.aspect;
      const padPx =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--page-x",
          ),
        ) || 24;
      const rightEdge = Math.max(0.25, 1 - (padPx * 2) / w);

      // Pada mobile: tempatkan tepat di bagian atas tengah layar agar tidak tertutup teks bawah
      targetAnchor.set(
        wide ? hw * (rightEdge * 0.56) : 0,
        wide ? hh + 0.3 : mobileScreen ? hh + 0.25 : hh + 0.4,
        0,
      );

      if (!isInitialized) {
        isInitialized = true;
        dropStartOffset = RM ? 0 : 4.2;
        anchor.set(
          targetAnchor.x,
          targetAnchor.y + dropStartOffset,
          targetAnchor.z,
        );

        for (let i = 0; i <= N + 1; i++) {
          const distY = i <= N ? i * SEG : N * SEG + CL;
          const swayX = RM ? 0 : (i / (N + 1)) * 0.14;
          P[i].set(anchor.x + swayX, anchor.y - distY, 0);
          Q[i].copy(P[i]);
        }
      }
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(hero);

    let drag = false,
      off = new THREE.Vector3(),
      tgt = new THREE.Vector3();
    const ray = new THREE.Raycaster(),
      pl0 = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
      v2 = new THREE.Vector2(),
      hit = new THREE.Vector3();
    const cast = (e) => {
      const r = cv.getBoundingClientRect();
      v2.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        (-(e.clientY - r.top) / r.height) * 2 + 1,
      );
      ray.setFromCamera(v2, C);
      return ray;
    };

    const onDown = (e) => {
      if (cast(e).intersectObject(card, true).length) {
        drag = true;
        ray.ray.intersectPlane(pl0, hit);
        off.copy(P[N + 1]).sub(hit);
        tgt.copy(P[N + 1]);
        cv.setPointerCapture(e.pointerId);
        cv.style.touchAction = "none";
        cv.style.cursor = "grabbing";
      }
    };
    const onMove = (e) => {
      cast(e);
      if (drag) {
        if (ray.ray.intersectPlane(pl0, hit)) tgt.copy(hit).add(off);
      } else {
        cv.style.cursor = ray.intersectObject(card, true).length
          ? "grab"
          : "default";
      }
    };
    const onUp = () => {
      if (drag) Q[N + 1].z = P[N + 1].z - (P[N + 1].x - Q[N + 1].x) * 0.6;
      drag = false;
      cv.style.touchAction = "pan-y";
      cv.style.cursor = "default";
    };

    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);

    function step(dt, t) {
      const elapsed = Math.max(0, (performance.now() - mountTime) / 1000);
      const progress = RM ? 1 : Math.min(1, elapsed / DROP_DURATION);
      const easeOut = 1 - Math.pow(1 - progress, 2.75);
      const currentOffset = dropStartOffset * (1 - easeOut);

      anchor.x += (targetAnchor.x - anchor.x) * 0.14;
      anchor.y = targetAnchor.y + currentOffset;
      anchor.z += (targetAnchor.z - anchor.z) * 0.14;

      const damping = progress < 1 ? 0.964 : 0.985;

      for (let i = 1; i <= N + 1; i++) {
        if (drag && i === N + 1) {
          Q[i].copy(P[i]);
          continue;
        }
        const p = P[i],
          q = Q[i];
        const vx = (p.x - q.x) * damping,
          vy = (p.y - q.y) * damping,
          vz = (p.z - q.z) * (damping - 0.003);
        q.copy(p);
        p.x += vx;
        p.y += vy - 20 * dt * dt;
        p.z += vz - p.z * 38 * dt * dt;
      }

      if (!drag && !RM && progress >= 0.85) {
        P[N + 1].x += Math.sin(t * 0.9) * 0.00018;
        P[N + 1].z += Math.cos(t * 0.7) * 0.00022;
      }

      for (let k = 0; k < 16; k++) {
        P[0].copy(anchor);
        if (drag) P[N + 1].copy(tgt);
        for (let i = 0; i <= N; i++) {
          const a = P[i],
            c = P[i + 1],
            d = i === N ? CL : SEG;
          const dx = c.x - a.x,
            dy = c.y - a.y,
            dz = c.z - a.z;
          const L = Math.hypot(dx, dy, dz) || 1e-4,
            df = (L - d) / L;
          const ia = i === 0 ? 0 : 1,
            ib = drag && i === N ? 0 : 1,
            s = ia + ib;
          if (!s) continue;
          a.x += (dx * df * ia) / s;
          a.y += (dy * df * ia) / s;
          a.z += (dz * df * ia) / s;
          c.x -= (dx * df * ib) / s;
          c.y -= (dy * df * ib) / s;
          c.z -= (dz * df * ib) / s;
        }
      }
    }

    let ry = 0,
      last = performance.now(),
      acc = 0,
      phi = 0,
      rafId = 0;
    const dir = new THREE.Vector3(),
      down = new THREE.Vector3(0, -1, 0),
      yax = new THREE.Vector3(0, 1, 0),
      qs = new THREE.Quaternion();
    const T = new THREE.Vector3(),
      N0 = new THREE.Vector3(),
      Bn = new THREE.Vector3(),
      W = new THREE.Vector3(),
      NM = new THREE.Vector3(),
      XC = new THREE.Vector3();

    function computeFrame(i) {
      const a = P[Math.max(i - 1, 0)],
        c = P[Math.min(i + 1, N)];
      T.set(c.x - a.x, c.y - a.y, c.z - a.z).normalize();
      N0.set(-T.y, T.x, 0);
      if (N0.lengthSq() < 1e-4) N0.set(1, 0, 0);
      N0.normalize();
      Bn.crossVectors(T, N0);
    }

    const frame = (now) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      acc += dt;
      while (acc >= 1 / 120) {
        step(1 / 120, now / 1000);
        acc -= 1 / 120;
      }

      const L = P[N],
        B = P[N + 1];
      dir.set(B.x - L.x, B.y - L.y, B.z - L.z).normalize();
      const vx = B.x - Q[N + 1].x;
      ry += ((RM ? 0 : Math.sin(now / 1200) * 0.16) + vx * 12 - ry) * 0.05;
      card.position.copy(L);
      card.quaternion
        .setFromUnitVectors(down, dir)
        .multiply(qs.setFromAxisAngle(yax, ry));

      computeFrame(N);
      XC.set(1, 0, 0).applyQuaternion(card.quaternion);
      let pe = Math.atan2(XC.dot(Bn), XC.dot(N0));
      if (pe > 1.5708) pe -= Math.PI;
      if (pe < -1.5708) pe += Math.PI;
      phi += Math.abs(pe - phi) > 1 ? pe - phi : (pe - phi) * 0.35;

      straps.forEach((s) => {
        let cum = 0;
        for (let i = 0; i < M; i++) {
          const p = P[i];
          if (i) cum += p.distanceTo(P[i - 1]);
          computeFrame(i);
          const u = i / N,
            e = phi * u * u * (3 - 2 * u),
            co = Math.cos(e),
            si = Math.sin(e);
          W.set(
            N0.x * co + Bn.x * si,
            N0.y * co + Bn.y * si,
            N0.z * co + Bn.z * si,
          );
          NM.crossVectors(T, W).normalize();
          const bx = p.x + s.side * SP * Math.pow(1 - u, 1.3),
            hw = STW / 2;
          s.pos.set(
            [
              bx - W.x * hw,
              p.y - W.y * hw,
              p.z - W.z * hw,
              bx + W.x * hw,
              p.y + W.y * hw,
              p.z + W.z * hw,
            ],
            i * 6,
          );
          s.uv.set([cum / TILE, 0, cum / TILE, 1], i * 4);
          s.nm.set([NM.x, NM.y, NM.z, NM.x, NM.y, NM.z], i * 6);
        }
        s.sg.attributes.position.needsUpdate = true;
        s.sg.attributes.uv.needsUpdate = true;
        s.sg.attributes.normal.needsUpdate = true;
      });

      R.render(S, C);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
      if (frontM.map) frontM.map.dispose();
      envTex.dispose();
      R.dispose();
    };
  }, [heroRef]);

  return (
    <canvas
      id="lanyard"
      ref={canvasRef}
      aria-label="Interactive lanyard badge"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
        zIndex: 1,
        pointerEvents: "auto",
        touchAction: "pan-y",
      }}
    />
  );
}
