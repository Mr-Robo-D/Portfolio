/* ==========================================================================
   Danilo Pereira de Lima — Portfolio Interactions (Vanilla JS)
   Theme toggle, PT-BR/EN switcher, mobile menu, copy email, scroll spy,
   archive category filters, and lightweight image carousel.
   ========================================================================== */

(function () {
    "use strict";

    const THEME_KEY = "portfolio-theme";
    const LANG_KEY = "portfolio-lang";
    const DEFAULT_THEME = "dark";
    const DEFAULT_LANG = "pt-BR";

    const html = document.documentElement;

    function safeStorageGet(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (_) {
            return null;
        }
    }

    function safeStorageSet(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (_) {
            /* ignore storage restrictions */
        }
    }

    /* ---------- Theme ---------- */
    function getPreferredTheme() {
        const saved = safeStorageGet(THEME_KEY);
        if (saved === "light" || saved === "dark") return saved;
        return DEFAULT_THEME;
    }

    function applyTheme(theme) {
        html.setAttribute("data-theme", theme);
        const toggleBtn = document.getElementById("theme-toggle");
        if (toggleBtn) {
            const icon = toggleBtn.querySelector("i");
            if (icon) {
                icon.className = theme === "dark" ? "fas fa-sun" : "fas fa-moon";
            }
            toggleBtn.setAttribute("aria-pressed", String(theme === "light"));
        }
    }

    function initThemeToggle() {
        applyTheme(getPreferredTheme());
        const toggleBtn = document.getElementById("theme-toggle");
        if (!toggleBtn) return;
        toggleBtn.addEventListener("click", () => {
            const current = html.getAttribute("data-theme") || DEFAULT_THEME;
            const next = current === "dark" ? "light" : "dark";
            applyTheme(next);
            safeStorageSet(THEME_KEY, next);
        });
    }

    /* ---------- Language (i18n) ---------- */
    function getDict(lang) {
        const all = window.PORTFOLIO_I18N || {};
        return all[lang] || all[DEFAULT_LANG] || {};
    }

    function getPreferredLang() {
        const saved = safeStorageGet(LANG_KEY);
        if (saved === "en" || saved === "pt-BR") return saved;
        return DEFAULT_LANG;
    }

    function applyLanguage(lang) {
        const dict = getDict(lang);
        html.setAttribute("lang", lang);

        // Update plain text nodes
        document.querySelectorAll("[data-i18n]").forEach((el) => {
            const key = el.getAttribute("data-i18n");
            if (dict[key] !== undefined) {
                el.textContent = dict[key];
            }
        });

        // Update rich text nodes (trusted static dictionary)
        document.querySelectorAll("[data-i18n-html]").forEach((el) => {
            const key = el.getAttribute("data-i18n-html");
            if (dict[key] !== undefined) {
                el.innerHTML = dict[key];
            }
        });

        // Update aria-labels
        document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
            const key = el.getAttribute("data-i18n-aria");
            if (dict[key] !== undefined) {
                el.setAttribute("aria-label", dict[key]);
            }
        });

        // Optional bilingual inline spans: data-pt / data-en
        document.querySelectorAll("[data-pt][data-en]").forEach((el) => {
            el.textContent = lang === "en" ? el.getAttribute("data-en") : el.getAttribute("data-pt");
        });

        // Update page <title> and meta description when page opts in via data-i18n-page
        const pageKey = document.body.getAttribute("data-i18n-page");
        if (pageKey === "home") {
            if (dict["meta.title"]) document.title = dict["meta.title"];
            const desc = document.querySelector('meta[name="description"]');
            if (desc && dict["meta.description"]) desc.setAttribute("content", dict["meta.description"]);
        } else if (pageKey === "projects") {
            if (dict["meta.projects.title"]) document.title = dict["meta.projects.title"];
            const desc = document.querySelector('meta[name="description"]');
            if (desc && dict["meta.projects.description"]) desc.setAttribute("content", dict["meta.projects.description"]);
        }

        // Update language toggle button state
        document.querySelectorAll(".lang-btn").forEach((btn) => {
            const target = btn.getAttribute("data-lang");
            btn.setAttribute("aria-pressed", String(target === lang));
        });
    }

    function initLanguageToggle() {
        const currentLang = getPreferredLang();
        applyLanguage(currentLang);

        document.querySelectorAll(".lang-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const target = btn.getAttribute("data-lang");
                if (target !== "pt-BR" && target !== "en") return;
                applyLanguage(target);
                safeStorageSet(LANG_KEY, target);
            });
        });
    }

    /* ---------- Mobile Navigation ---------- */
    function initMobileMenu() {
        const menuBtn = document.getElementById("nav-menu-btn");
        const navLinks = document.getElementById("nav-links");
        if (!menuBtn || !navLinks) return;

        function closeMenu() {
            navLinks.classList.remove("is-open");
            menuBtn.setAttribute("aria-expanded", "false");
            const icon = menuBtn.querySelector("i");
            if (icon) icon.className = "fas fa-bars";
        }

        menuBtn.addEventListener("click", () => {
            const open = navLinks.classList.toggle("is-open");
            menuBtn.setAttribute("aria-expanded", String(open));
            const icon = menuBtn.querySelector("i");
            if (icon) icon.className = open ? "fas fa-times" : "fas fa-bars";
        });

        navLinks.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeMenu();
        });
    }

    /* ---------- Active Nav Scroll Spy ---------- */
    function initScrollSpy() {
        const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
        if (!navLinks.length || !("IntersectionObserver" in window)) return;

        const sections = navLinks
            .map((link) => document.querySelector(link.getAttribute("href")))
            .filter(Boolean);

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = `#${entry.target.id}`;
                        navLinks.forEach((link) => {
                            link.classList.toggle("is-active", link.getAttribute("href") === id);
                        });
                    }
                });
            },
            { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
        );

        sections.forEach((sec) => observer.observe(sec));
    }

    /* ---------- Copy Email ---------- */
    function initCopyEmail() {
        const copyBtn = document.getElementById("copy-email-btn");
        const feedback = document.getElementById("copy-feedback");
        if (!copyBtn) return;

        copyBtn.addEventListener("click", async () => {
            const email = copyBtn.getAttribute("data-email") || "danilo.lima.dev@hotmail.com";
            const dict = getDict(html.getAttribute("lang") || DEFAULT_LANG);
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const ta = document.createElement("textarea");
                    ta.value = email;
                    ta.style.position = "fixed";
                    ta.style.opacity = "0";
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand("copy");
                    document.body.removeChild(ta);
                }
                if (feedback) feedback.textContent = dict["contact.copied"] || "Copied!";
            } catch (_) {
                if (feedback) feedback.textContent = dict["contact.copyError"] || "Error copying.";
            }
            window.setTimeout(() => {
                if (feedback) feedback.textContent = "";
            }, 3200);
        });
    }

    /* ---------- Reveal Animations ---------- */
    function initReveal() {
        const targets = document.querySelectorAll(".reveal");
        if (!targets.length) return;

        if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            targets.forEach((el) => el.classList.add("is-visible"));
            return;
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
        );

        targets.forEach((el) => observer.observe(el));
    }

    /* ---------- Archive Category Filters ---------- */
    function initFilters() {
        const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
        const cards = Array.from(document.querySelectorAll(".project-card[data-category]"));
        const emptyState = document.getElementById("archive-empty");
        if (!filterBtns.length || !cards.length) return;

        filterBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                const filter = btn.getAttribute("data-filter");
                filterBtns.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle("is-active", active);
                    b.setAttribute("aria-pressed", String(active));
                });

                let visibleCount = 0;
                cards.forEach((card) => {
                    const cats = (card.getAttribute("data-category") || "").split(/\s+/);
                    const match = filter === "all" || cats.includes(filter);
                    card.classList.toggle("is-hidden", !match);
                    if (match) visibleCount += 1;
                });

                if (emptyState) {
                    emptyState.hidden = visibleCount > 0;
                }
            });
        });
    }

    /* ---------- Lightweight Vanilla Carousel ---------- */
    function initCarousels() {
        document.querySelectorAll(".mini-carousel").forEach((carousel) => {
            const track = carousel.querySelector(".mini-carousel-track");
            const slides = Array.from(carousel.querySelectorAll(".mini-carousel-slide"));
            if (!track || slides.length <= 1) return;

            let index = 0;

            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "carousel-btn prev";
            prevBtn.setAttribute("aria-label", "Imagem anterior");
            prevBtn.innerHTML = '<i class="fas fa-chevron-left" aria-hidden="true"></i>';

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "carousel-btn next";
            nextBtn.setAttribute("aria-label", "Próxima imagem");
            nextBtn.innerHTML = '<i class="fas fa-chevron-right" aria-hidden="true"></i>';

            const dotsWrap = document.createElement("div");
            dotsWrap.className = "carousel-dots";

            const dots = slides.map((_, i) => {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = i === 0 ? "carousel-dot is-active" : "carousel-dot";
                dot.setAttribute("aria-label", `Slide ${i + 1}`);
                dot.addEventListener("click", () => goTo(i));
                dotsWrap.appendChild(dot);
                return dot;
            });

            function goTo(nextIndex) {
                index = (nextIndex + slides.length) % slides.length;
                track.style.transform = `translateX(-${index * 100}%)`;
                dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
            }

            prevBtn.addEventListener("click", () => goTo(index - 1));
            nextBtn.addEventListener("click", () => goTo(index + 1));

            carousel.appendChild(prevBtn);
            carousel.appendChild(nextBtn);
            carousel.appendChild(dotsWrap);
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        initThemeToggle();
        initLanguageToggle();
        initMobileMenu();
        initScrollSpy();
        initCopyEmail();
        initReveal();
        initFilters();
        initCarousels();
    });
})();
