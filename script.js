(function () {
  const root = document.documentElement;
  root.classList.add("js-reveal");

  const scrollProgressEl = document.getElementById("scroll-progress");
  const themeToggle = document.getElementById("theme-toggle");
  const printBtn = document.getElementById("print-btn");
  const mobilePrintBtn = document.getElementById("mobile-print-btn");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  const toastEl = document.getElementById("toast");
  const contactForm = document.getElementById("contact-form");
  const currentYearEl = document.getElementById("current-year");

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // Scroll reading progress bar
  function updateScrollProgress() {
    if (!scrollProgressEl) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) {
      scrollProgressEl.style.width = "0%";
      return;
    }
    const percent = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
    scrollProgressEl.style.width = `${percent.toFixed(1)}%`;
  }

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Theme initialization & toggle
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    root.setAttribute("data-theme", "dark");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", nextTheme);
      localStorage.setItem("portfolio-theme", nextTheme);
    });
  }

  // Mobile navigation helpers
  function closeMobileMenu() {
    if (!mobileMenuBtn || !mobileNav) return;
    mobileMenuBtn.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  }

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("click", (event) => {
      if (mobileNav.hidden) return;
      const target = event.target;
      if (target instanceof Node && !mobileNav.contains(target) && !mobileMenuBtn.contains(target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    });
  }

  // Print CV buttons (desktop & mobile)
  function triggerPrint() {
    closeMobileMenu();
    window.print();
  }

  if (printBtn) {
    printBtn.addEventListener("click", triggerPrint);
  }
  if (mobilePrintBtn) {
    mobilePrintBtn.addEventListener("click", triggerPrint);
  }

  // Toast helper
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // Delegated click handler for project tabs and copy buttons (works reliably on touch devices)
  document.addEventListener("click", async (event) => {
    const targetEl = event.target instanceof Element ? event.target : null;
    if (!targetEl) return;

    const tab = targetEl.closest("[data-project-tab]");
    if (tab) {
      const card = tab.closest(".project-card");
      const target = tab.getAttribute("data-project-tab");
      if (card && target) {
        card.querySelectorAll("[data-project-tab]").forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle("is-active", isActive);
          t.setAttribute("aria-selected", String(isActive));
        });

        card.querySelectorAll("[data-project-panel]").forEach((panel) => {
          const isMatch = panel.getAttribute("data-project-panel") === target;
          panel.hidden = !isMatch;
          panel.classList.toggle("is-active", isMatch);
        });
      }
      return;
    }

    const copyBtn = targetEl.closest("[data-copy]");
    if (copyBtn) {
      const text = copyBtn.getAttribute("data-copy");
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        showToast("Copied: " + text);
      } catch {
        const tempInput = document.createElement("input");
        tempInput.value = text;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showToast("Copied: " + text);
      }
    }
  });

  // Contact form mailto composer
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("sender-name")?.value.trim() || "";
      const subject = document.getElementById("sender-subject")?.value.trim() || "";
      const message = document.getElementById("sender-message")?.value.trim() || "";

      const body = `Hi Krishna,%0D%0A%0D%0A${encodeURIComponent(message)}%0D%0A%0D%0ABest regards,%0D%0A${encodeURIComponent(name)}`;
      const mailtoUrl = `mailto:kp1398340@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;
      window.location.href = mailtoUrl;
      showToast("Opening email client...");
    });
  }

  // Scroll reveal animations (mobile-safe threshold + fallback)
  const revealNodes = document.querySelectorAll(".reveal");
  function revealInViewport() {
    const viewHeight = window.innerHeight || document.documentElement.clientHeight;
    revealNodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top <= viewHeight * 0.96) {
        node.classList.add("is-visible");
      }
    });
  }

  if ("IntersectionObserver" in window && revealNodes.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -10px 0px" }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
    revealInViewport();
    setTimeout(() => {
      revealNodes.forEach((node) => node.classList.add("is-visible"));
    }, 900);
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  // Active nav link highlighting
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-desktop .nav-link");
  if ("IntersectionObserver" in window && sections.length > 0 && navLinks.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("active", isMatch);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }
})();
