(() => {
  // =========================================================
  // 2 MINIMALIST FUNCTIONING COGS
  // =========================================================
  function createCogSVG({ size = 120, teeth = 12 }) {
    const cx = 50;
    const cy = 50;
    const outerR = 46;
    const rootR = 36;
    const step = (Math.PI * 2) / teeth;

    let path = "";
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

      path += i === 0
        ? `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`
        : ` L ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
      for (let p = 1; p < pts.length; p++) {
        path += ` L ${pts[p][0].toFixed(2)} ${pts[p][1].toFixed(2)}`;
      }
    }
    path += " Z";

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.classList.add("cog-svg");

    svg.innerHTML = `
      <path d="${path}" fill="#050505" stroke="var(--orange)" stroke-width="2.6" />
      <circle cx="50" cy="50" r="24" fill="none" stroke="var(--orange)" stroke-width="2" />
      <circle cx="50" cy="50" r="9" fill="#050505" stroke="var(--orange)" stroke-width="2.4" />
    `;
    return svg;
  }

  const topCog = createCogSVG({ size: 124, teeth: 14 });
  const bottomCog = createCogSVG({ size: 100, teeth: 12 });

  document.getElementById("cog-top").appendChild(topCog);
  document.getElementById("cog-bottom").appendChild(bottomCog);

  // Scroll + tab-switch spin physics
  let scrollAngle = 0;
  let burstAngle = 0;
  let burstVelocity = 0;
  let rafId = null;

  const viewportScroll = document.getElementById("viewport-scroll");

  function updateCogs() {
    const total = scrollAngle + burstAngle;
    topCog.style.transform = `rotate(${(total * 0.45).toFixed(1)}deg)`;
    bottomCog.style.transform = `rotate(${(-total * 0.55).toFixed(1)}deg)`;
  }

  function stepBurst() {
    if (Math.abs(burstVelocity) < 0.2) {
      burstVelocity = 0;
      rafId = null;
      return;
    }
    burstAngle += burstVelocity;
    burstVelocity *= 0.92;
    updateCogs();
    rafId = requestAnimationFrame(stepBurst);
  }

  function spinCogs(power = 22) {
    burstVelocity += power;
    if (!rafId) {
      rafId = requestAnimationFrame(stepBurst);
    }
  }

  viewportScroll.addEventListener("scroll", () => {
    scrollAngle = viewportScroll.scrollTop * 0.8;
    updateCogs();
  });

  // =========================================================
  // TAB CONTENT RENDERING
  // =========================================================
  const viewportContent = document.getElementById("viewport-content");

  function renderTab(tab) {
    let html = "";

    if (tab === "about") {
      html = `
        <h2 class="section-heading">${SITE_DATA.about.heading}</h2>
        ${SITE_DATA.about.paragraphs.map((p) => `<p class="bio-paragraph">${p}</p>`).join("")}
      `;
    } else if (tab === "education") {
      html = `
        <h2 class="section-heading">${SITE_DATA.education.heading}</h2>
        ${SITE_DATA.education.entries
          .map(
            (e) => `
            <article class="entry-item">
              <div class="entry-meta">${e.period} &mdash; ${e.institution}</div>
              <h3 class="entry-title">${e.title}</h3>
              <p class="entry-desc">${e.description}</p>
            </article>`
          )
          .join("")}
      `;
    } else if (tab === "certificates") {
      html = `
        <h2 class="section-heading">${SITE_DATA.certificates.heading}</h2>
        ${SITE_DATA.certificates.entries
          .map(
            (c, i) => `
            <article class="entry-item">
              <div class="entry-meta">${c.issuer} &mdash; ${c.date}</div>
              <h3 class="entry-title">${c.title}</h3>
              <div class="entry-actions">
                <button class="action-btn" type="button" data-cert-index="${i}">View</button>
              </div>
            </article>`
          )
          .join("")}
      `;
    } else if (tab === "projects") {
      html = `
        <h2 class="section-heading">${SITE_DATA.projects.heading}</h2>
        ${SITE_DATA.projects.entries
          .map(
            (p) => `
            <article class="entry-item">
              <div class="entry-meta">${p.date}</div>
              <h3 class="entry-title">${p.title}</h3>
              <p class="entry-desc">${p.description}</p>
              <div class="entry-actions">
                <a class="action-btn" href="${p.liveUrl}" target="_blank" rel="noopener noreferrer">Live</a>
                <a class="action-btn" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">Source</a>
              </div>
            </article>`
          )
          .join("")}
      `;
    }

    // Re-trigger subtle fade animation
    viewportContent.style.animation = "none";
    viewportContent.offsetHeight;
    viewportContent.style.animation = "";
    viewportContent.innerHTML = html;
    viewportScroll.scrollTop = 0;
    scrollAngle = 0;
    bindCertificateButtons();
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderTab(btn.dataset.tab);
      spinCogs(24);
    });
  });

  // =========================================================
  // SOCIAL BUTTONS
  // =========================================================
  const ICONS = {
    email: `<svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>`,
    github: `<svg viewBox="0 0 24 24"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5z"/></svg>`,
    twitter: `<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24"><path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.5c0-1.31-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4V9z"/></svg>`
  };

  const socialContainer = document.getElementById("social-buttons");
  SITE_DATA.socials.forEach((s) => {
    const item = document.createElement("div");
    item.className = "social-item";

    const link = document.createElement("a");
    link.className = "social-btn";
    link.href = s.url;
    link.setAttribute("aria-label", s.label);
    if (!s.url.startsWith("mailto:")) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    link.innerHTML = ICONS[s.id] || "";

    const label = document.createElement("span");
    label.className = "social-label";
    label.textContent = s.label;

    item.appendChild(link);
    item.appendChild(label);
    socialContainer.appendChild(item);
  });

  // =========================================================
  // CERTIFICATE MODAL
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
        modalBody.innerHTML = cert.image
          ? `<img class="modal-img" src="${cert.image}" alt="${cert.title}" />`
          : `<div class="modal-placeholder">${cert.issuer} &mdash; ${cert.date}<br/><br/>Add an image path in <code>data.js</code> to display this certificate.</div>`;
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
  // INIT
  // =========================================================
  document.getElementById("site-name").textContent = SITE_DATA.profile.name;
  document.getElementById("site-subtitle").textContent = SITE_DATA.profile.subtitle;
  renderTab("about");
  updateCogs();
})();
