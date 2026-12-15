(() => {
  // =========================================================
  // PROCEDURAL SVG COGWHEEL GENERATOR
  // =========================================================
  const METALS = {
    brass: { light: "#f2cf7e", mid: "#b5832d", dark: "#4f360d", stroke: "#2b1d07" },
    copper: { light: "#eb9260", mid: "#a6522c", dark: "#4f2210", stroke: "#291007" },
    iron: { light: "#6b655c", mid: "#3b3732", dark: "#1b1917", stroke: "#0c0b0a" },
    steel: { light: "#999388", mid: "#5c574f", dark: "#2b2824", stroke: "#141210" }
  };

  let gearUid = 0;

  function createGearSVG({ size = 80, teeth = 12, metal = "brass", spokes = 4 }) {
    const id = `gear-grad-${++gearUid}`;
    const palette = METALS[metal] || METALS.brass;
    const cx = 50;
    const cy = 50;
    const outerR = 46;
    const rootR = 36;
    const innerRimR = 26;
    const hubR = 11;

    let d = "";
    const step = (Math.PI * 2) / teeth;

    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.2;
      const a2 = a0 + step * 0.32;
      const a3 = a0 + step * 0.68;
      const a4 = a0 + step * 0.8;

      const pts = [
        [cx + rootR * Math.cos(a0), cy + rootR * Math.sin(a0)],
        [cx + rootR * Math.cos(a1), cy + rootR * Math.sin(a1)],
        [cx + outerR * Math.cos(a2), cy + outerR * Math.sin(a2)],
        [cx + outerR * Math.cos(a3), cy + outerR * Math.sin(a3)],
        [cx + rootR * Math.cos(a4), cy + rootR * Math.sin(a4)]
      ];

      d += (i === 0 ? `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}` : ` L ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`);
      for (let p = 1; p < pts.length; p++) {
        d += ` L ${pts[p][0].toFixed(2)} ${pts[p][1].toFixed(2)}`;
      }
    }
    d += " Z";

    // Cutout holes between spokes for intricate mechanical depth
    let cutouts = "";
    if (spokes > 0) {
      const spokeStep = (Math.PI * 2) / spokes;
      for (let i = 0; i < spokes; i++) {
        const angle = i * spokeStep + spokeStep / 2;
        const hx = cx + 19 * Math.cos(angle);
        const hy = cy + 19 * Math.sin(angle);
        cutouts += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="5.5" fill="#0d0a08" stroke="${palette.stroke}" stroke-width="1.2"/>`;
      }
    }

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.classList.add("gear-svg");

    svg.innerHTML = `
      <defs>
        <radialGradient id="${id}" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stop-color="${palette.light}" />
          <stop offset="55%" stop-color="${palette.mid}" />
          <stop offset="100%" stop-color="${palette.dark}" />
        </radialGradient>
      </defs>
      <path d="${d}" fill="url(#${id})" stroke="${palette.stroke}" stroke-width="2" />
      <circle cx="50" cy="50" r="${innerRimR}" fill="none" stroke="${palette.stroke}" stroke-width="1.8" opacity="0.7" />
      ${cutouts}
      <circle cx="50" cy="50" r="${hubR}" fill="${palette.dark}" stroke="${palette.light}" stroke-width="1.5" />
      <circle cx="50" cy="50" r="4.5" fill="#0d0a08" />
    `;
    return svg;
  }

  // =========================================================
  // POPULATE DENSE GEAR TRAINS (BACKGROUND, BORDER, LINKAGES)
  // =========================================================
  const dynamicGears = []; // { el, speed, direction, baseAngle }

  function mountScrollGear(container, config) {
    const svg = createGearSVG(config);
    svg.style.left = `${config.x}px`;
    svg.style.top = `${config.y}px`;
    container.appendChild(svg);
    dynamicGears.push({
      el: svg,
      speed: config.speed,
      direction: config.direction,
      baseAngle: config.baseAngle || 0
    });
  }

  function buildAllGears() {
    // 1. Giant ambient background gears
    const bgLayer = document.getElementById("bg-gears");
    const bgSpecs = [
      { size: 320, teeth: 22, metal: "iron", spokes: 6, x: "-6%", y: "-8%", dur: "68s", rev: false },
      { size: 240, teeth: 16, metal: "brass", spokes: 5, x: "18%", y: "62%", dur: "52s", rev: true },
      { size: 360, teeth: 24, metal: "steel", spokes: 6, x: "72%", y: "-10%", dur: "80s", rev: true },
      { size: 280, teeth: 18, metal: "copper", spokes: 5, x: "78%", y: "66%", dur: "60s", rev: false },
      { size: 200, teeth: 14, metal: "iron", spokes: 4, x: "42%", y: "20%", dur: "46s", rev: false }
    ];
    bgSpecs.forEach((spec) => {
      const svg = createGearSVG(spec);
      svg.classList.add("bg-gear-spin");
      if (spec.rev) svg.classList.add("reverse");
      svg.style.left = spec.x;
      svg.style.top = spec.y;
      svg.style.setProperty("--spin-dur", spec.dur);
      bgLayer.appendChild(svg);
    });

    // 2. Top-Right Viewport Cluster (interlocking)
    const tr = document.getElementById("gears-top-right");
    mountScrollGear(tr, { size: 96, teeth: 14, metal: "brass", spokes: 5, x: 42, y: 0, speed: 0.35, direction: 1 });
    mountScrollGear(tr, { size: 64, teeth: 10, metal: "copper", spokes: 4, x: 2, y: 22, speed: 0.52, direction: -1 });
    mountScrollGear(tr, { size: 54, teeth: 9, metal: "steel", spokes: 3, x: 84, y: 78, speed: 0.62, direction: -1 });
    mountScrollGear(tr, { size: 40, teeth: 8, metal: "iron", spokes: 0, x: 46, y: 84, speed: 0.78, direction: 1 });

    // 3. Bottom-Left Viewport Cluster (interlocking, beside socials)
    const bl = document.getElementById("gears-bottom-left");
    mountScrollGear(bl, { size: 104, teeth: 16, metal: "brass", spokes: 6, x: 0, y: 38, speed: 0.32, direction: -1 });
    mountScrollGear(bl, { size: 68, teeth: 11, metal: "copper", spokes: 4, x: 76, y: 74, speed: 0.48, direction: 1 });
    mountScrollGear(bl, { size: 56, teeth: 9, metal: "iron", spokes: 4, x: 8, y: -4, speed: 0.58, direction: 1 });
    mountScrollGear(bl, { size: 42, teeth: 8, metal: "steel", spokes: 3, x: 64, y: 26, speed: 0.72, direction: -1 });

    // 4. Left Spine Vertical Gear Train along Viewport Edge
    const spine = document.getElementById("gears-left-spine");
    const spineSpecs = [
      { size: 46, teeth: 9, metal: "brass", y: 12, dir: 1 },
      { size: 38, teeth: 8, metal: "copper", y: 52, dir: -1 },
      { size: 50, teeth: 10, metal: "steel", y: 86, dir: 1 },
      { size: 36, teeth: 8, metal: "brass", y: 132, dir: -1 },
      { size: 48, teeth: 10, metal: "iron", y: 164, dir: 1 },
      { size: 40, teeth: 8, metal: "copper", y: 208, dir: -1 },
      { size: 46, teeth: 9, metal: "brass", y: 244, dir: 1 }
    ];
    spineSpecs.forEach((g) => {
      mountScrollGear(spine, {
        size: g.size,
        teeth: g.teeth,
        metal: g.metal,
        spokes: 3,
        x: 0,
        y: g.y,
        speed: 0.55,
        direction: g.dir
      });
    });

    // 5. Bottom-Right Accent Cluster
    const br = document.getElementById("gears-bottom-right");
    mountScrollGear(br, { size: 78, teeth: 12, metal: "copper", spokes: 5, x: 26, y: 24, speed: 0.42, direction: 1 });
    mountScrollGear(br, { size: 48, teeth: 8, metal: "brass", spokes: 3, x: -4, y: 56, speed: 0.65, direction: -1 });

    // 6. Small Linkage Cogs on each Lever Shaft
    document.querySelectorAll(".linkage-gear-mount").forEach((mount, idx) => {
      const svg = createGearSVG({
        size: 32,
        teeth: 8,
        metal: idx % 2 === 0 ? "brass" : "copper",
        spokes: 0
      });
      svg.style.position = "static";
      mount.appendChild(svg);
      dynamicGears.push({
        el: svg,
        speed: 0.9,
        direction: idx % 2 === 0 ? 1 : -1,
        baseAngle: 0
      });
    });
  }

  // =========================================================
  // GEAR PHYSICS: SCROLL-LINKED + TAB-SWITCH BURST
  // =========================================================
  let scrollAngle = 0;
  let burstAngle = 0;
  let burstVelocity = 0;
  let animFrameId = null;

  const viewportScroll = document.getElementById("viewport-scroll");
  const scrollTelemetry = document.getElementById("scroll-telemetry");
  const gaugeNeedle = document.getElementById("gauge-needle");

  function renderGearRotations() {
    const total = scrollAngle + burstAngle;
    for (const g of dynamicGears) {
      const deg = g.baseAngle + total * g.speed * g.direction;
      g.el.style.transform = `rotate(${deg.toFixed(1)}deg)`;
    }
    const rev = Math.round(Math.abs(total) % 360)
      .toString()
      .padStart(3, "0");
    scrollTelemetry.textContent = `REV: ${rev}°`;
  }

  function animateBurst() {
    if (Math.abs(burstVelocity) < 0.25) {
      burstVelocity = 0;
      animFrameId = null;
      return;
    }
    burstAngle += burstVelocity;
    burstVelocity *= 0.93;
    renderGearRotations();
    animFrameId = requestAnimationFrame(animateBurst);
  }

  function triggerGearBurst(power = 26) {
    burstVelocity += power;
    if (!animFrameId) {
      animFrameId = requestAnimationFrame(animateBurst);
    }
  }

  viewportScroll.addEventListener("scroll", () => {
    scrollAngle = viewportScroll.scrollTop * 0.9;
    renderGearRotations();

    // Gently deflect pressure gauge needle based on scroll depth
    const maxScroll = Math.max(1, viewportScroll.scrollHeight - viewportScroll.clientHeight);
    const ratio = viewportScroll.scrollTop / maxScroll;
    const needleDeg = -55 + ratio * 110;
    gaugeNeedle.style.transform = `translateX(-50%) rotate(${needleDeg.toFixed(1)}deg)`;
  });

  // =========================================================
  // CONTENT RENDERING
  // =========================================================
  let activeTab = "about";
  const viewportContent = document.getElementById("viewport-content");
  const viewportTabLabel = document.getElementById("viewport-tab-label");
  const consoleStatus = document.getElementById("console-status");
  const viewportShutter = document.getElementById("viewport-shutter");

  function renderTabHTML(tab) {
    if (tab === "about") {
      const { heading, paragraphs, highlights } = SITE_DATA.about;
      return `
        <h2 class="section-heading">${heading}</h2>
        ${paragraphs.map((p) => `<p class="bio-paragraph">${p}</p>`).join("")}
        <div class="dossier-card">
          <div class="card-meta">OPERATOR SPECIFICATIONS</div>
          ${highlights
            .map(
              (h) => `
              <p class="card-desc">
                <strong style="color: var(--brass-bright); font-family: var(--font-mono);">${h.label}:</strong> ${h.value}
              </p>`
            )
            .join("")}
        </div>
      `;
    }

    if (tab === "education") {
      const { heading, entries } = SITE_DATA.education;
      return `
        <h2 class="section-heading">${heading}</h2>
        ${entries
          .map(
            (item) => `
            <article class="dossier-card">
              <div class="card-meta">${item.period} // ${item.institution}</div>
              <h3 class="card-title">${item.title}</h3>
              <p class="card-desc">${item.description}</p>
            </article>`
          )
          .join("")}
      `;
    }

    if (tab === "certificates") {
      const { heading, entries } = SITE_DATA.certificates;
      return `
        <h2 class="section-heading">${heading}</h2>
        ${entries
          .map(
            (cert, idx) => `
            <article class="dossier-card">
              <div class="card-meta">${cert.date} // ${cert.issuer}</div>
              <h3 class="card-title">${cert.title}</h3>
              <p class="card-desc">${cert.description}</p>
              <div class="card-actions">
                <button class="brass-action-btn" data-cert-index="${idx}" data-tooltip="Press to inspect certificate">
                  Inspect Seal
                </button>
              </div>
            </article>`
          )
          .join("")}
      `;
    }

    if (tab === "projects") {
      const { heading, entries } = SITE_DATA.projects;
      return `
        <h2 class="section-heading">${heading}</h2>
        ${entries
          .map(
            (proj) => `
            <article class="dossier-card">
              <div class="card-meta">${proj.date}</div>
              <h3 class="card-title">${proj.title}</h3>
              <p class="card-desc">${proj.description}</p>
              <div class="tag-row">
                ${proj.tags.map((t) => `<span class="mech-tag">${t}</span>`).join("")}
              </div>
              <div class="card-actions">
                <a class="brass-action-btn" href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" data-tooltip="Open live deployment">Launch</a>
                <a class="brass-action-btn" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer" data-tooltip="Inspect source repository">Source</a>
              </div>
            </article>`
          )
          .join("")}
      `;
    }
    return "";
  }

  function activateTab(tab, animate = true) {
    activeTab = tab;
    const displayLabel = tab === "about" ? "ABOUT ME" : tab.toUpperCase();

    document.querySelectorAll(".lever-row").forEach((row) => {
      row.classList.toggle("active", row.dataset.tab === tab);
    });

    viewportTabLabel.textContent = displayLabel;
    consoleStatus.textContent = `CHAMBER: ${displayLabel}`;

    if (!animate) {
      viewportContent.innerHTML = renderTabHTML(tab);
      bindCertificateButtons();
      return;
    }

    // Engage mechanical shutter + spin gears
    triggerGearBurst(32);
    viewportShutter.classList.add("closed");

    setTimeout(() => {
      viewportContent.innerHTML = renderTabHTML(tab);
      viewportScroll.scrollTop = 0;
      scrollAngle = 0;
      bindCertificateButtons();
      viewportShutter.classList.remove("closed");
    }, 240);
  }

  // =========================================================
  // STRICT LEVER PHYSICS (LONG-CLICK OR DRAG-DOWN ONLY)
  // =========================================================
  const HOLD_DURATION_MS = 520;
  const DRAG_THRESHOLD_PX = 28;

  function setupLevers() {
    document.querySelectorAll(".lever-unit").forEach((lever) => {
      const tab = lever.dataset.tab;
      const handle = lever.querySelector(".lever-handle");
      const chargeBar = lever.querySelector(".charge-bar");

      let isPointerDown = false;
      let startY = 0;
      let holdStart = 0;
      let holdRaf = null;
      let engagedDuringGesture = false;

      function resetVisualState() {
        lever.classList.remove("dragging", "charging");
        chargeBar.style.height = "0%";
        handle.style.removeProperty("--pull-y");
        if (holdRaf) {
          cancelAnimationFrame(holdRaf);
          holdRaf = null;
        }
      }

      function engageLever() {
        engagedDuringGesture = true;
        resetVisualState();
        if (activeTab !== tab) {
          activateTab(tab, true);
        } else {
          // Still spin gears slightly if re-pulling active lever
          triggerGearBurst(14);
        }
      }

      function tickHold() {
        if (!isPointerDown || engagedDuringGesture) return;
        const elapsed = performance.now() - holdStart;
        const progress = Math.min(1, elapsed / HOLD_DURATION_MS);
        chargeBar.style.height = `${Math.round(progress * 100)}%`;

        // Gently pull handle down as pressure builds
        const autoPull = progress * 24;
        if (!lever.dataset.dragActive) {
          handle.style.setProperty("--pull-y", `${autoPull}px`);
        }

        if (progress >= 1) {
          engageLever();
          return;
        }
        holdRaf = requestAnimationFrame(tickHold);
      }

      lever.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        lever.setPointerCapture(e.pointerId);
        isPointerDown = true;
        engagedDuringGesture = false;
        startY = e.clientY;
        holdStart = performance.now();
        delete lever.dataset.dragActive;

        lever.classList.add("dragging", "charging");
        holdRaf = requestAnimationFrame(tickHold);
      });

      lever.addEventListener("pointermove", (e) => {
        if (!isPointerDown || engagedDuringGesture) return;
        const deltaY = Math.max(0, e.clientY - startY);
        if (deltaY > 4) {
          lever.dataset.dragActive = "true";
          const clamped = Math.min(26, deltaY);
          handle.style.setProperty("--pull-y", `${clamped}px`);
          chargeBar.style.height = `${Math.min(100, Math.round((deltaY / DRAG_THRESHOLD_PX) * 100))}%`;
        }
        if (deltaY >= DRAG_THRESHOLD_PX) {
          engageLever();
        }
      });

      function handleRelease() {
        if (!isPointerDown) return;
        isPointerDown = false;
        if (!engagedDuringGesture) {
          // Strict rejection of quick single-click: spring back & nudge
          resetVisualState();
          lever.classList.add("nudge");
          setTimeout(() => lever.classList.remove("nudge"), 320);
        }
      }

      lever.addEventListener("pointerup", handleRelease);
      lever.addEventListener("pointercancel", handleRelease);

      // Keyboard accessibility: hold Space/Enter
      lever.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
          e.preventDefault();
          isPointerDown = true;
          engagedDuringGesture = false;
          holdStart = performance.now();
          lever.classList.add("charging");
          holdRaf = requestAnimationFrame(tickHold);
        }
      });

      lever.addEventListener("keyup", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleRelease();
        }
      });
    });
  }

  // =========================================================
  // SOCIAL PUSH-BUTTONS (WITH ILLUMINATED PRESS STATE)
  // =========================================================
  const SOCIAL_ICONS = {
    email: `<svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>`,
    github: `<svg viewBox="0 0 24 24"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5z"/></svg>`,
    twitter: `<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24"><path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.5c0-1.31-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4V9z"/></svg>`
  };

  function buildSocialButtons() {
    const container = document.getElementById("social-buttons");
    SITE_DATA.socials.forEach((item) => {
      const wrap = document.createElement("div");
      wrap.className = "social-btn-wrap";

      const btn = document.createElement("a");
      btn.className = "social-btn";
      btn.href = item.url;
      if (!item.url.startsWith("mailto:")) {
        btn.target = "_blank";
        btn.rel = "noopener noreferrer";
      }
      btn.setAttribute("data-tooltip", item.tooltip);
      btn.setAttribute("aria-label", item.label);
      btn.innerHTML = SOCIAL_ICONS[item.id] || "";

      btn.addEventListener("click", () => {
        document.querySelectorAll(".social-btn").forEach((b) => b.classList.remove("pressed"));
        btn.classList.add("pressed");
        triggerGearBurst(12);
      });

      const label = document.createElement("span");
      label.className = "social-label";
      label.textContent = item.label;

      wrap.appendChild(btn);
      wrap.appendChild(label);
      container.appendChild(wrap);
    });
  }

  // =========================================================
  // CERTIFICATE MODAL VIEWER
  // =========================================================
  const modal = document.getElementById("cert-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");

  function bindCertificateButtons() {
    document.querySelectorAll("[data-cert-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cert = SITE_DATA.certificates.entries[Number(btn.dataset.certIndex)];
        if (!cert) return;
        modalTitle.textContent = cert.title;
        if (cert.image) {
          modalBody.innerHTML = `<img class="modal-cert-img" src="${cert.image}" alt="${cert.title}" />`;
        } else {
          modalBody.innerHTML = `
            <div class="modal-cert-placeholder">
              <strong style="color: var(--brass-bright);">${cert.issuer} — ${cert.date}</strong>
              <p>${cert.description}</p>
              <p style="font-size: 0.72rem; opacity: 0.75;">Add an image path in data.js (e.g. "assets/cert-1.jpg") to render the scan here.</p>
            </div>
          `;
        }
        modal.hidden = false;
      });
    });
  }

  modalClose.addEventListener("click", () => (modal.hidden = true));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
  });

  // =========================================================
  // STEAMPUNK HOVER TOOLTIP SYSTEM
  // =========================================================
  const tooltip = document.getElementById("steampunk-tooltip");

  function positionTooltip(e) {
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    const rect = tooltip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 10) x = e.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = e.clientY - rect.height - pad;
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  }

  document.addEventListener("mouseover", (e) => {
    const target = e.target.closest("[data-tooltip]");
    if (!target) return;
    tooltip.textContent = target.getAttribute("data-tooltip");
    tooltip.classList.add("visible");
    positionTooltip(e);
  });

  document.addEventListener("mousemove", (e) => {
    if (tooltip.classList.contains("visible")) {
      positionTooltip(e);
    }
  });

  document.addEventListener("mouseout", (e) => {
    const target = e.target.closest("[data-tooltip]");
    if (target && !target.contains(e.relatedTarget)) {
      tooltip.classList.remove("visible");
    }
  });

  // =========================================================
  // BOOT CONSOLE
  // =========================================================
  document.getElementById("site-name").textContent = SITE_DATA.profile.name;
  document.getElementById("site-subtitle").textContent = SITE_DATA.profile.subtitle;

  buildAllGears();
  buildSocialButtons();
  setupLevers();
  activateTab("about", false);
  renderGearRotations();
})();
