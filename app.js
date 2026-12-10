/* app.js: EN/DE language handling, services dropdown and mobile menu.
   - No automatic redirects. Every page is reachable directly in its language (good for users and search engines).
   - Pages with <html data-static-lang> are written in one language; language links simply open the counterpart page.
   - Other pages (data-en / data-de attributes) switch their text in place. */
(() => {
  const LANGS = ["en", "de"];
  const STATIC = document.documentElement.hasAttribute("data-static-lang");

  function storedLang() {
    try {
      const v = localStorage.getItem("lang");
      if (localStorage.getItem("lang_manual") === "1" && LANGS.includes(v)) return v;
    } catch (e) {}
    return null;
  }

  function browserLang() {
    const l = (navigator.language || "en").toLowerCase();
    return l.startsWith("de") ? "de" : "en";
  }

  function setLang(lang) {
    try {
      localStorage.setItem("lang", lang);
      localStorage.setItem("lang_manual", "1");
    } catch (e) {}
  }

  // Text switching for bilingual pages
  function bindI18nTexts(lang) {
    const key = `data-${lang}`;
    document.querySelectorAll(`[${key}]`).forEach((el) => {
      const val = el.getAttribute(key);
      if (val !== null && val !== "") el.textContent = val;
    });
    document.querySelectorAll(`[${key}-placeholder]`).forEach((el) => {
      const val = el.getAttribute(`${key}-placeholder`);
      if (val) el.setAttribute("placeholder", val);
    });
    document.querySelectorAll(`[${key}-aria]`).forEach((el) => {
      const val = el.getAttribute(`${key}-aria`);
      if (val) el.setAttribute("aria-label", val);
    });
    document.querySelectorAll(`[${key}-href]`).forEach((el) => {
      const val = el.getAttribute(`${key}-href`);
      if (val) el.setAttribute("href", val);
    });
    document.querySelectorAll(".lang-switch a[data-lang]").forEach((a) => {
      if (a.getAttribute("data-lang") === lang) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    document.documentElement.setAttribute("lang", lang);
  }

  // Language links
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-lang]");
    if (!a) return;
    const lang = a.getAttribute("data-lang");
    if (!LANGS.includes(lang)) return;
    setLang(lang);
    if (STATIC) {
      if (a.getAttribute("href") === "#") e.preventDefault();
      return; // follow the link to the counterpart page
    }
    e.preventDefault();
    bindI18nTexts(lang);
  });

  // Services dropdown (touch and keyboard)
  function initNavDropdown() {
    document.querySelectorAll(".nav-dd-toggle").forEach((btn) => {
      const dd = btn.closest(".nav-dd");
      if (!dd) return;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const open = dd.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
    document.addEventListener("click", (e) => {
      document.querySelectorAll(".nav-dd.open").forEach((dd) => {
        if (!dd.contains(e.target)) {
          dd.classList.remove("open");
          const b = dd.querySelector(".nav-dd-toggle");
          if (b) b.setAttribute("aria-expanded", "false");
        }
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      document.querySelectorAll(".nav-dd.open").forEach((dd) => {
        dd.classList.remove("open");
        const b = dd.querySelector(".nav-dd-toggle");
        if (b) { b.setAttribute("aria-expanded", "false"); b.focus(); }
      });
    });
  }

  // Mobile menu
  function initMobileMenu() {
    const btn = document.getElementById("menu-toggle");
    const nav = document.getElementById("nav");
    if (!btn || !nav) return;
    const close = () => { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#nav") && !e.target.closest("#menu-toggle")) close();
    });
    window.addEventListener("resize", () => { if (window.innerWidth > 900) close(); });
  }

  function init() {
    initMobileMenu();
    initNavDropdown();
    if (!STATIC) bindI18nTexts(storedLang() || browserLang());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
