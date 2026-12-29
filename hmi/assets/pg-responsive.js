/* ==========================================================================
   PENGROW — Adaptive Desktop Sidebar Controller & Layout Enhancer
   - Never modifies or reparents React-managed DOM nodes.
   - Mirrors the existing .t3m-items .t3m-btn navigation buttons verbatim,
     preserving all icons, labels, active states, and click handlers.
   - Persists sidebar collapse state in localStorage.
   - Works identically across ALL 6 templates (template1–template6).
   ========================================================================== */
(function () {
  "use strict";

  var SIDEBAR_ID = "pgr-desktop-sidebar";
  var STORAGE_KEY = "pgr_sidebar_collapsed";
  var observer = null;
  var rafId = null;

  function isCollapsed() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function setCollapsed(val) {
    try {
      window.localStorage.setItem(STORAGE_KEY, val ? "1" : "0");
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function getShell() {
    return document.querySelector(".dashboard-shell");
  }

  function getBrandInfo(shell) {
    var nameEl =
      shell.querySelector(".pgd-brand-name") ||
      shell.querySelector(".t3d-brand-name") ||
      shell.querySelector(".t3p-id-name");
    var subEl =
      shell.querySelector(".pgd-brand-sub") ||
      shell.querySelector(".t3d-brand-sub") ||
      shell.querySelector(".t3p-id-tag");
    var logoImg =
      shell.querySelector(".pgd-logo-btn img") ||
      shell.querySelector(".t3d-logo-btn img") ||
      shell.querySelector(".t3p-logo img");

    var tpl = shell.getAttribute("data-template") || "template1";
    var tplNames = {
      template1: "Classic Bistro",
      template2: "Fresh Modern",
      template3: "Midnight Luxe",
      template4: "Sakura Dining",
      template5: "Artisan Lounge",
      template6: "Calm Minimal"
    };

    return {
      name: (nameEl && nameEl.textContent && nameEl.textContent.trim()) || "PenGrow HMI",
      sub: (subEl && subEl.textContent && subEl.textContent.trim()) || tplNames[tpl] || "Restaurant Console",
      logoSrc: logoImg ? logoImg.getAttribute("src") : ""
    };
  }

  function makeFallbackLogoSvg() {
    return (
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/>' +
      '<path d="M6 17h12"/></svg>'
    );
  }

  function makeCollapseIcon(collapsed) {
    var d = collapsed ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6";
    return (
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="' + d + '"/></svg>'
    );
  }

  function buildSidebar(shell) {
    var aside = document.createElement("aside");
    aside.id = SIDEBAR_ID;
    aside.className = "pgr-sidebar";
    aside.setAttribute("aria-label", "Primary navigation");

    aside.innerHTML =
      '<div class="pgr-sidebar-head">' +
        '<div class="pgr-sb-logo" data-pgr-logo></div>' +
        '<div class="pgr-sb-brand">' +
          '<p class="pgr-sb-name" data-pgr-name></p>' +
          '<p class="pgr-sb-sub" data-pgr-sub></p>' +
        '</div>' +
      '</div>' +
      '<div class="pgr-sb-section-lbl">Navigation</div>' +
      '<nav class="pgr-sb-nav" data-pgr-nav aria-label="Dashboard sections"></nav>' +
      '<div class="pgr-sb-foot">' +
        '<button type="button" class="pgr-sb-collapse" data-pgr-collapse aria-label="Toggle sidebar">' +
          '<span data-pgr-collapse-ico></span>' +
          '<span class="pgr-sb-collapse-lbl">Collapse</span>' +
        '</button>' +
      '</div>';

    var collapseBtn = aside.querySelector("[data-pgr-collapse]");
    if (collapseBtn) {
      collapseBtn.addEventListener("click", function () {
        var next = shell.getAttribute("data-pgr-sidebar") !== "collapsed";
        shell.setAttribute("data-pgr-sidebar", next ? "collapsed" : "expanded");
        setCollapsed(next);
        syncCollapseIcon(aside, next);
      });
    }

    shell.insertBefore(aside, shell.firstChild);
    return aside;
  }

  function syncCollapseIcon(aside, collapsed) {
    var ico = aside.querySelector("[data-pgr-collapse-ico]");
    var lbl = aside.querySelector(".pgr-sb-collapse-lbl");
    var btn = aside.querySelector("[data-pgr-collapse]");
    if (ico) ico.innerHTML = makeCollapseIcon(collapsed);
    if (lbl) lbl.textContent = collapsed ? "Expand" : "Collapse";
    if (btn) btn.setAttribute("title", collapsed ? "Expand sidebar" : "Collapse sidebar");
  }

  function syncSidebar() {
    var shell = getShell();
    if (!shell) return;

    var aside = document.getElementById(SIDEBAR_ID);
    if (!aside || !shell.contains(aside)) {
      if (aside && aside.parentNode) aside.parentNode.removeChild(aside);
      aside = buildSidebar(shell);
    }

    var collapsed = isCollapsed();
    if (!shell.hasAttribute("data-pgr-sidebar")) {
      shell.setAttribute("data-pgr-sidebar", collapsed ? "collapsed" : "expanded");
    } else {
      collapsed = shell.getAttribute("data-pgr-sidebar") === "collapsed";
    }
    syncCollapseIcon(aside, collapsed);

    // Sync brand identity (name, subtitle, logo)
    var brand = getBrandInfo(shell);
    var nameEl = aside.querySelector("[data-pgr-name]");
    var subEl = aside.querySelector("[data-pgr-sub]");
    var logoEl = aside.querySelector("[data-pgr-logo]");
    if (nameEl && nameEl.textContent !== brand.name) nameEl.textContent = brand.name;
    if (subEl && subEl.textContent !== brand.sub) subEl.textContent = brand.sub;
    if (logoEl) {
      var prevSrc = logoEl.getAttribute("data-src") || "";
      if (brand.logoSrc && brand.logoSrc !== prevSrc) {
        logoEl.innerHTML = '<img src="' + brand.logoSrc.replace(/"/g, "&quot;") + '" alt="" />';
        logoEl.setAttribute("data-src", brand.logoSrc);
      } else if (!brand.logoSrc && prevSrc !== "__fallback__") {
        logoEl.innerHTML = makeFallbackLogoSvg();
        logoEl.setAttribute("data-src", "__fallback__");
      }
    }

    // Mirror mobile meniscus nav buttons (.t3m-items .t3m-btn) without altering them
    var navEl = aside.querySelector("[data-pgr-nav]");
    var sourceBtns = Array.prototype.slice.call(shell.querySelectorAll(".t3m-items .t3m-btn"));
    if (navEl && sourceBtns.length > 0) {
      var signature = sourceBtns
        .map(function (b) {
          return (b.getAttribute("aria-label") || "") + ":" + (b.getAttribute("aria-current") || "");
        })
        .join("|");

      if (navEl.getAttribute("data-sig") !== signature) {
        navEl.innerHTML = "";
        sourceBtns.forEach(function (srcBtn, idx) {
          var label = srcBtn.getAttribute("aria-label") || (srcBtn.textContent || "").trim() || ("Tab " + (idx + 1));
          var isActive = srcBtn.getAttribute("aria-current") === "page";
          var icoSrc = srcBtn.querySelector(".t3m-btn-ico svg");

          var sbBtn = document.createElement("button");
          sbBtn.type = "button";
          sbBtn.className = "pgr-sb-item";
          sbBtn.setAttribute("title", label);
          sbBtn.setAttribute("aria-label", label);
          if (isActive) sbBtn.setAttribute("aria-current", "page");

          var icoWrap = document.createElement("span");
          icoWrap.className = "pgr-sb-item-ico";
          if (icoSrc) {
            icoWrap.appendChild(icoSrc.cloneNode(true));
          }

          var lblWrap = document.createElement("span");
          lblWrap.className = "pgr-sb-item-lbl";
          lblWrap.textContent = label;

          sbBtn.appendChild(icoWrap);
          sbBtn.appendChild(lblWrap);

          sbBtn.addEventListener("click", function () {
            var liveBtns = shell.querySelectorAll(".t3m-items .t3m-btn");
            if (liveBtns[idx]) liveBtns[idx].click();
          });

          navEl.appendChild(sbBtn);
        });
        navEl.setAttribute("data-sig", signature);
      }
    }

    // Opt Analytics wrapper into desktop 2-column grid safely (no reparenting!)
    var analyticsWrap = shell.querySelector(".t3a-wrap");
    if (analyticsWrap && !analyticsWrap.hasAttribute("data-pgr-desktop-grid")) {
      analyticsWrap.setAttribute("data-pgr-desktop-grid", "true");
    }
  }

  var TEMPLATE_NAMES = [
    "Midnight Luxe",
    "Classic Bistro",
    "Modern Table",
    "Sakura Blossom",
    "Rustic Feast",
    "Golden Garden"
  ];

  function isDesktopWebView() {
    return window.matchMedia && window.matchMedia("(min-width: 1024px)").matches;
  }

  function enhanceTemplateCarousel() {
    var stage = document.querySelector(".pg-vtpl-stage");
    if (!stage || stage.getAttribute("data-pgr-hscroll") === "1") return;
    stage.setAttribute("data-pgr-hscroll", "1");
    if (!stage.hasAttribute("tabindex")) stage.setAttribute("tabindex", "0");
    if (!stage.hasAttribute("role")) stage.setAttribute("role", "region");
    if (!stage.hasAttribute("aria-label")) stage.setAttribute("aria-label", "Template carousel");

    var activeIndex = 0;

    var cards = function () {
      return Array.prototype.slice.call(stage.querySelectorAll(".pg-vtpl-card"));
    };

    var applyActiveState = function (idx) {
      var list = cards();
      if (!list.length) return;
      activeIndex = Math.max(0, Math.min(list.length - 1, idx));

      list.forEach(function (card, i) {
        card.setAttribute("data-active", i === activeIndex ? "true" : "false");
      });

      var nameEl = document.querySelector(".pg-vtpl-name-text");
      if (nameEl && TEMPLATE_NAMES[activeIndex]) {
        nameEl.textContent = TEMPLATE_NAMES[activeIndex];
      }

      var dots = document.querySelectorAll(".pg-vtpl-dot");
      dots.forEach(function (dot, i) {
        dot.setAttribute("data-active", i === activeIndex ? "true" : "false");
      });

      var prevBtn = document.querySelector('.pg-vtpl-arrow-btn[aria-label="Previous template"]');
      var nextBtn = document.querySelector('.pg-vtpl-arrow-btn[aria-label="Next template"]');
      if (prevBtn) prevBtn.disabled = activeIndex === 0;
      if (nextBtn) nextBtn.disabled = activeIndex >= list.length - 1;

      stage.setAttribute("data-pgr-idx", String(activeIndex));
    };

    var syncActiveFromHorizontalScroll = function () {
      if (!isDesktopWebView()) return;
      var list = cards();
      if (!list.length) return;
      var center = stage.scrollLeft + stage.clientWidth / 2;
      var bestIdx = 0;
      var bestDist = Infinity;
      list.forEach(function (card, i) {
        var cCenter = card.offsetLeft + card.offsetWidth / 2;
        var dist = Math.abs(cCenter - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      applyActiveState(bestIdx);
    };

    var scrollToCard = function (idx) {
      var list = cards();
      var clamped = Math.max(0, Math.min(list.length - 1, idx));
      var target = list[clamped];
      if (!target) return;
      applyActiveState(clamped);
      if (typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      } else {
        var left = target.offsetLeft - (stage.clientWidth - target.offsetWidth) / 2;
        stage.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
      }
    };

    // Click on a card selects & smoothly centers it (without hijacking the open arrow button)
    stage.addEventListener("click", function (ev) {
      if (!isDesktopWebView()) return;
      if (ev.target.closest(".pg-vtpl-open-btn")) return;
      var card = ev.target.closest(".pg-vtpl-card");
      if (!card) return;
      var idx = cards().indexOf(card);
      if (idx >= 0 && !moved) scrollToCard(idx);
    });

    // Keyboard navigation (ArrowLeft / ArrowRight) when carousel is focused
    stage.addEventListener("keydown", function (ev) {
      if (!isDesktopWebView()) return;
      if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        scrollToCard(activeIndex - 1);
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        scrollToCard(activeIndex + 1);
      }
    });

    // Translate mouse wheel vertical scroll to smooth left-to-right scroll on desktop only
    stage.addEventListener("wheel", function (ev) {
      if (!isDesktopWebView()) return;
      if (Math.abs(ev.deltaY) >= Math.abs(ev.deltaX)) {
        ev.preventDefault();
        ev.stopPropagation();
        stage.scrollLeft += ev.deltaY * 1.1;
      }
    }, { passive: false });

    // Allow comfortable click-drag left/right scrolling on desktop
    var isDown = false;
    var startX = 0;
    var startScrollLeft = 0;
    var moved = false;

    stage.addEventListener("pointerdown", function (ev) {
      if (!isDesktopWebView() || ev.button !== 0) return;
      isDown = true;
      moved = false;
      startX = ev.clientX;
      startScrollLeft = stage.scrollLeft;
    });

    stage.addEventListener("pointermove", function (ev) {
      if (!isDown || !isDesktopWebView()) return;
      var dx = ev.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      if (moved) {
        stage.scrollLeft = startScrollLeft - dx;
      }
    });

    var endDrag = function () {
      isDown = false;
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointerleave", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    // Sync active highlight, chip name, dots, and arrows as user scrolls horizontally
    var hRaf = null;
    stage.addEventListener("scroll", function () {
      if (!isDesktopWebView() || hRaf !== null) return;
      hRaf = window.requestAnimationFrame(function () {
        hRaf = null;
        syncActiveFromHorizontalScroll();
      });
    }, { passive: true });

    // Hook footer dots & arrows on desktop only so they move left/right instead of vertically
    var footer = document.querySelector(".pg-vtpl-footer");
    if (footer && footer.getAttribute("data-pgr-hbind") !== "1") {
      footer.setAttribute("data-pgr-hbind", "1");
      footer.addEventListener("click", function (ev) {
        if (!isDesktopWebView()) return;
        var dot = ev.target.closest(".pg-vtpl-dot");
        if (dot) {
          ev.preventDefault();
          ev.stopPropagation();
          var allDots = Array.prototype.slice.call(footer.querySelectorAll(".pg-vtpl-dot"));
          var idx = allDots.indexOf(dot);
          if (idx >= 0) scrollToCard(idx);
          return;
        }
        var arrow = ev.target.closest(".pg-vtpl-arrow-btn");
        if (arrow) {
          ev.preventDefault();
          ev.stopPropagation();
          var cur = parseInt(stage.getAttribute("data-pgr-idx") || "0", 10) || 0;
          var isPrev = arrow.getAttribute("aria-label") === "Previous template";
          scrollToCard(isPrev ? cur - 1 : cur + 1);
        }
      }, true);
    }

    if (isDesktopWebView()) {
      window.requestAnimationFrame(syncActiveFromHorizontalScroll);
    }
  }

  function enhanceMenuPreview() {
    var ps = document.querySelectorAll("p");
    var eyebrow = null;
    for (var i = 0; i < ps.length; i++) {
      if ((ps[i].textContent || "").trim().toUpperCase() === "MENU PREVIEW") {
        eyebrow = ps[i];
        break;
      }
    }
    if (!eyebrow || !eyebrow.parentElement || !eyebrow.parentElement.parentElement) return;
    var head = eyebrow.parentElement;
    var panel = head.parentElement;
    if (panel.getAttribute("data-pgr-mp-panel") !== "1") {
      panel.setAttribute("data-pgr-mp-panel", "1");
      head.setAttribute("data-pgr-mp-head", "1");
    }

    var kids = Array.prototype.slice.call(panel.children);
    kids.forEach(function (el) {
      if (el === head) return;
      var txt = (el.textContent || "").toUpperCase();
      if (el.querySelector("section") || txt.indexOf("NO CONFIGURED MENU ITEMS") !== -1) {
        if (el.getAttribute("data-pgr-mp-scroll") !== "1") {
          el.setAttribute("data-pgr-mp-scroll", "1");
        }
        var listDiv = el.querySelector("section > div");
        if (listDiv && listDiv.getAttribute("data-pgr-mp-grid") !== "1") {
          listDiv.setAttribute("data-pgr-mp-grid", "1");
        }
      } else if (txt.indexOf("EDIT MENU") !== -1 || txt.indexOf("CONFIRM & SEND") !== -1) {
        if (el.getAttribute("data-pgr-mp-footer") !== "1") {
          el.setAttribute("data-pgr-mp-footer", "1");
        }
      } else if (el.querySelector("button")) {
        if (el.getAttribute("data-pgr-mp-tabs") !== "1") {
          el.setAttribute("data-pgr-mp-tabs", "1");
        }
        var innerRow = el.querySelector('div[style*="justify-content: center"], div[style*="justifyContent"]');
        if (innerRow && innerRow.getAttribute("data-pgr-mp-pills") !== "1") {
          innerRow.setAttribute("data-pgr-mp-pills", "1");
        }
      }
    });
  }

  function tagTemplateWebBackgrounds() {
    var tplIds = ["template1", "template2", "template3", "template4", "template5", "template6"];
    tplIds.forEach(function (tplId) {
      var nodes = document.querySelectorAll('[style*="' + tplId + '_bg"]');
      nodes.forEach(function (el) {
        if (el.getAttribute("data-pgr-tpl-bg") !== tplId) {
          el.setAttribute("data-pgr-tpl-bg", tplId);
        }
      });
    });
  }

  function scheduleSync() {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(function () {
      rafId = null;
      syncSidebar();
      enhanceTemplateCarousel();
      enhanceMenuPreview();
      tagTemplateWebBackgrounds();
    });
  }

  function start() {
    scheduleSync();
    if (observer) observer.disconnect();
    observer = new MutationObserver(scheduleSync);
    observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-current", "data-template", "src"]
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
