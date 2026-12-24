document.addEventListener("DOMContentLoaded", () => {
  // 1. Scroll progress bar
  const progressBar = document.querySelector(".scroll-progress");

  const updateScrollProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  };

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 2. Scroll reveals & animated metric meters
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = document.querySelectorAll(".reveal");
  const metricFills = document.querySelectorAll(".metric-fill[data-width]");

  const animateMetricFills = (scope = document) => {
    scope.querySelectorAll(".metric-fill[data-width]").forEach((bar) => {
      const targetWidth = bar.getAttribute("data-width");
      if (targetWidth) {
        bar.style.width = targetWidth;
      }
    });
  };

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    animateMetricFills();
  } else {
    requestAnimationFrame(() => {
      animateMetricFills(document.querySelector(".hero") || document);
    });

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          animateMetricFills(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealItems.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
      revealObserver.observe(el);
    });

    if (metricFills.length > 0 && document.querySelectorAll(".reveal .metric-fill").length === 0) {
      animateMetricFills();
    }
  }

  // 3. Project switcher for Flagship (#case-studies) and any tabbed stage
  const triggers = document.querySelectorAll("[data-target]");
  const panels = document.querySelectorAll(".case-panel[data-panel]");

  const setActiveProject = (targetId, shouldScroll = false, sourceEl = null) => {
    if (!targetId) return;

    const targetPanel = document.querySelector(`.case-panel[data-panel="${targetId}"]`);
    if (!targetPanel) return;

    const stage = targetPanel.closest(".case-stage");
    const scopedPanels = stage ? stage.querySelectorAll(".case-panel[data-panel]") : panels;

    scopedPanels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.panel === targetId);
    });

    const scopedTriggers = stage
      ? stage.closest("section")?.querySelectorAll("[data-target]") || triggers
      : triggers;

    const isFlagshipTrigger =
      sourceEl && (sourceEl.classList.contains("jump-btn") || sourceEl.closest(".side-bookmarks"));

    if (isFlagshipTrigger) {
      document.querySelectorAll(".jump-btn[data-target], .side-bookmarks [data-target]").forEach((el) => {
        const isMatch = el.dataset.target === targetId;
        el.classList.toggle("is-active", isMatch);
        if (el.getAttribute("role") === "tab") {
          el.setAttribute("aria-selected", String(isMatch));
        }
      });
    } else {
      scopedTriggers.forEach((el) => {
        const isMatch = el.dataset.target === targetId;
        el.classList.toggle("is-active", isMatch);
        if (el.getAttribute("role") === "tab") {
          el.setAttribute("aria-selected", String(isMatch));
        }
      });
    }

    if (shouldScroll) {
      const scrollTarget =
        sourceEl && sourceEl.classList.contains("jump-btn")
          ? document.getElementById("case-studies") || targetPanel.closest("section") || targetPanel
          : targetPanel.closest("section") || targetPanel;
      const behavior = prefersReducedMotion ? "auto" : "smooth";
      scrollTarget.scrollIntoView({ behavior, block: "start" });
    }
  };

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;
      const shouldScroll =
        btn.classList.contains("jump-btn") ||
        btn.classList.contains("bookmark-tab") ||
        btn.classList.contains("proj-tab");
      setActiveProject(targetId, shouldScroll, btn);
    });
  });

  // 4. Supporting projects filter pills (legacy .filter-pill / .mini-card)
  const filterPills = document.querySelectorAll(".filter-pill[data-filter]");
  const miniCards = document.querySelectorAll(".mini-card[data-category]");

  if (filterPills.length > 0 && miniCards.length > 0) {
    filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const selectedFilter = pill.getAttribute("data-filter");

        filterPills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-pressed", String(active));
        });

        miniCards.forEach((card) => {
          const categories = (card.getAttribute("data-category") || "").split(/\s+/);
          const show = selectedFilter === "all" || categories.includes(selectedFilter);
          card.hidden = !show;
        });
      });
    });
  }

  // 5. Additional degree projects filter pills (.add-filter-btn / .add-card)
  const addFilterButtons = document.querySelectorAll(".add-filter-btn[data-add-filter]");
  const addCards = document.querySelectorAll(".add-card[data-add-cat]");

  if (addFilterButtons.length > 0 && addCards.length > 0) {
    addFilterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.addFilter;

        addFilterButtons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("is-active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });

        addCards.forEach((card) => {
          card.hidden = filter !== "all" && card.dataset.addCat !== filter;
        });
      });
    });
  }
});