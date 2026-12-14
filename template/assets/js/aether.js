/* Aether UI — Interactive Runtime (Theme, Command Palette ⌘K, Drawers, Filters, Copy, Toasts) */
(function () {
  const THEME_KEY = "aether_theme_v1";

  const PAGES = [
    { group: "Analytics", title: "Executive Overview", href: "index.html", hint: "MRR, Retention, Live Stream" },
    { group: "Analytics", title: "Product & Funnel Analytics", href: "analytics.html", hint: "Cohorts, Funnel, Channels" },
    { group: "Analytics", title: "AI Token Telemetry", href: "ai-usage.html", hint: "LLM Cost, P95 Latency, Models" },
    { group: "Analytics", title: "Revenue & MRR Movements", href: "revenue.html", hint: "Stripe-style Net MRR Forecast" },
    { group: "Workspace", title: "AI Prompt Playground", href: "ai-playground.html", hint: "Streaming Chat, Temp Slider, Models" },
    { group: "Workspace", title: "Customers CRM", href: "customers.html", hint: "Accounts, LTV, Detail Drawer" },
    { group: "Workspace", title: "Customer 360° Profile", href: "customer-detail.html", hint: "LTV, Usage Chart, Timeline" },
    { group: "Workspace", title: "Issue Tracker", href: "issues.html", hint: "Linear-style Triage & Priorities" },
    { group: "Workspace", title: "Sprint Board", href: "kanban.html", hint: "Drag & Drop Kanban Columns" },
    { group: "Workspace", title: "Support Inbox", href: "inbox.html", hint: "3-Pane Customer Threads" },
    { group: "Workspace", title: "Deployments & Logs", href: "deployments.html", hint: "Vercel-style Builds & Terminal" },
    { group: "Workspace", title: "Launch Roadmap", href: "calendar.html", hint: "Release Schedule & Milestones" },
    { group: "Workspace", title: "Product Changelog", href: "changelog.html", hint: "Linear-style Release Notes" },
    { group: "Billing", title: "Invoices & Payouts", href: "invoices.html", hint: "Receipts, Status, Drawer" },
    { group: "Billing", title: "Pricing & Plans", href: "pricing.html", hint: "Monthly / Annual Toggle" },
    { group: "Billing", title: "Upgrade Checkout", href: "checkout.html", hint: "Stripe-grade Payment Flow" },
    { group: "Developer", title: "API Keys & Webhooks", href: "api-keys.html", hint: "Secrets, Scopes, Deliveries" },
    { group: "Developer", title: "Team & RBAC", href: "team.html", hint: "Members, Roles, Permissions" },
    { group: "Developer", title: "Workspace Settings", href: "settings.html", hint: "4-Tab General, Security, Alerts" },
    { group: "Developer", title: "Security Audit Log", href: "audit-log.html", hint: "Enterprise Event Stream + JSONL" },
    { group: "Developer", title: "Design System & UI Kit", href: "components.html", hint: "12 Interactive UI Kit Sections" },
    { group: "Developer", title: "Transactional Emails", href: "emails.html", hint: "4 Templates + Desktop/Mobile + Copy" },
    { group: "Developer", title: "Documentation", href: "docs.html", hint: "Setup, Tokens, Code Copy" },
    { group: "Marketing", title: "SaaS Landing Page", href: "landing.html", hint: "Hero, Bento Grid, Pricing, FAQ" },
    { group: "Auth & Utility", title: "3-Step Onboarding Wizard", href: "onboarding.html", hint: "Workspace → Plan → Invite" },
    { group: "Auth & Utility", title: "Sign In", href: "login.html", hint: "Passkey, SSO, Email" },
    { group: "Auth & Utility", title: "Create Workspace", href: "signup.html", hint: "Registration Flow" },
    { group: "Auth & Utility", title: "Reset Password", href: "forgot-password.html", hint: "Recovery Flow" },
    { group: "Auth & Utility", title: "404 & System Status", href: "404.html", hint: "Minimal Error Page" }
  ];

  // 1. Theme Init
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem(THEME_KEY, t);
    document.querySelectorAll("[data-theme-label]").forEach(el => {
      el.textContent = t === "light" ? "Dark" : "Light";
    });
    window.dispatchEvent(new CustomEvent("aether:theme", { detail: t }));
  }
  const savedTheme = localStorage.getItem(THEME_KEY) || "dark";
  applyTheme(savedTheme);

  window.Aether = {
    toggleTheme() {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      this.toast(`Switched to ${next === "light" ? "Light" : "Obsidian Dark"} theme`);
    },
    toast(msg) {
      let el = document.getElementById("aether-toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "aether-toast";
        el.className = "a-toast";
        document.body.appendChild(el);
      }
      el.innerHTML = `<span class="dot dot-emerald"></span><span>${msg}</span>`;
      el.classList.add("show");
      clearTimeout(window._aetherToastTimer);
      window._aetherToastTimer = setTimeout(() => el.classList.remove("show"), 2200);
    },
    copy(text, label) {
      if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
      this.toast(label ? `Copied ${label}` : "Copied to clipboard");
    },
    downloadFile(filename, content, mime = "text/csv;charset=utf-8;") {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 500);
      this.toast(`Downloaded ${filename}`);
    },
    openModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.add("open");
    },
    closeModal(id) {
      if (id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove("open");
      } else {
        document.querySelectorAll(".modal-bd.open").forEach(m => m.classList.remove("open"));
      }
    },
    chartColors() {
      const light = document.documentElement.getAttribute("data-theme") === "light";
      return {
        grid: light ? "rgba(9,9,11,0.07)" : "rgba(255,255,255,0.07)",
        tick: light ? "#71717a" : "#71717a",
        tooltipBg: light ? "#18181b" : "#18181b",
        tooltipBorder: light ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.14)",
      };
    },
    openDrawer(title, html) {
      let bd = document.getElementById("aether-drawer-bd");
      if (!bd) {
        bd = document.createElement("div");
        bd.id = "aether-drawer-bd";
        bd.className = "drawer-backdrop";
        bd.innerHTML = `<div class="drawer"><div class="drawer-head"><strong id="a-dr-title" style="font-size:15px;"></strong><button class="btn btn-sm btn-ghost" onclick="Aether.closeDrawer()">✕</button></div><div class="drawer-body" id="a-dr-body"></div></div>`;
        bd.addEventListener("click", e => { if (e.target === bd) Aether.closeDrawer(); });
        document.body.appendChild(bd);
      }
      document.getElementById("a-dr-title").textContent = title;
      document.getElementById("a-dr-body").innerHTML = html;
      bd.classList.add("open");
    },
    closeDrawer() {
      const bd = document.getElementById("aether-drawer-bd");
      if (bd) bd.classList.remove("open");
    },
    toggleSidebar() {
      const sb = document.querySelector(".sidebar");
      if (sb) sb.classList.toggle("open");
    },
    openCmdK() {
      const bd = document.getElementById("cmdk-backdrop");
      if (!bd) return;
      bd.classList.add("open");
      const inp = document.getElementById("cmdk-input");
      inp.value = "";
      renderCmdK("");
      setTimeout(() => inp.focus(), 20);
    },
    closeCmdK() {
      const bd = document.getElementById("cmdk-backdrop");
      if (bd) bd.classList.remove("open");
    }
  };

  // 2. Command Palette Injection
  let selectedIdx = 0;
  let currentMatches = PAGES;

  function renderCmdK(query) {
    const q = query.trim().toLowerCase();
    currentMatches = PAGES.filter(p =>
      !q || (p.title + " " + p.group + " " + p.hint).toLowerCase().includes(q)
    );
    selectedIdx = 0;
    const list = document.getElementById("cmdk-list");
    if (!list) return;
    if (!currentMatches.length) {
      list.innerHTML = `<div style="padding:20px;text-align:center;color:var(--text-3);font-size:13px;">No matching pages or actions.</div>`;
      return;
    }
    list.innerHTML = currentMatches.map((p, i) => `
      <a href="${p.href}" class="cmdk-item ${i === 0 ? "selected" : ""}" data-idx="${i}">
        <div>
          <div style="font-weight:500;color:var(--text);">${p.title}</div>
          <div style="font-size:11.5px;color:var(--text-3);">${p.hint}</div>
        </div>
        <span class="kbd">${p.group}</span>
      </a>
    `).join("");
  }

  function mountCmdK() {
    if (document.getElementById("cmdk-backdrop")) return;
    const bd = document.createElement("div");
    bd.id = "cmdk-backdrop";
    bd.className = "cmdk-backdrop";
    bd.innerHTML = `
      <div class="cmdk-box">
        <div class="cmdk-input-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--text-3)"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="cmdk-input" class="cmdk-input" placeholder="Jump to any of 29 pages, settings, or docs..." autocomplete="off" />
          <span class="kbd">ESC</span>
        </div>
        <div id="cmdk-list" class="cmdk-list"></div>
        <div class="cmdk-foot">
          <span>↑↓ Navigate · ↵ Open</span>
          <span>Aether UI · 29 Pages</span>
        </div>
      </div>
    `;
    bd.addEventListener("click", e => { if (e.target === bd) Aether.closeCmdK(); });
    document.body.appendChild(bd);

    const inp = document.getElementById("cmdk-input");
    inp.addEventListener("input", e => renderCmdK(e.target.value));
    inp.addEventListener("keydown", e => {
      const items = document.querySelectorAll("#cmdk-list .cmdk-item");
      if (!items.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % items.length;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + items.length) % items.length;
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = currentMatches[selectedIdx];
        if (target) window.location.href = target.href;
        return;
      } else return;
      items.forEach((el, idx) => el.classList.toggle("selected", idx === selectedIdx));
      items[selectedIdx].scrollIntoView({ block: "nearest" });
    });
  }

  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      Aether.openCmdK();
    } else if (e.key === "Escape") {
      Aether.closeCmdK();
      Aether.closeDrawer();
      Aether.closeModal();
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    mountCmdK();
    // Table quick filter helper
    document.querySelectorAll("[data-filter-table]").forEach(inp => {
      const tableSel = inp.getAttribute("data-filter-table");
      inp.addEventListener("input", () => {
        const q = inp.value.trim().toLowerCase();
        document.querySelectorAll(`${tableSel} tbody tr`).forEach(tr => {
          tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? "" : "none";
        });
      });
    });
    // Segmented button active toggle
    document.querySelectorAll(".segmented").forEach(group => {
      group.querySelectorAll(".seg-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          group.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });
    });
  });
})();
