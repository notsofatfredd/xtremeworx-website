(function () {
  var header = document.getElementById("siteHeader");
  var navToggle = document.getElementById("navToggle");
  var mobileNav = document.getElementById("mobileNav");
  var yearEl = document.getElementById("year");

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  window.addEventListener("scroll", function () {
    if (window.scrollY > 12) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  });

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = mobileNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      navToggle.textContent = isOpen ? "✕" : "☰";
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.textContent = "☰";
      });
    });
  }

  // Services dropdown: close on outside click or Escape.
  var drop = document.querySelector("details.nav-drop");
  if (drop) {
    document.addEventListener("click", function (e) {
      if (drop.open && !drop.contains(e.target)) { drop.open = false; }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drop.open) { drop.open = false; drop.querySelector("summary").focus(); }
    });
  }

  // Gallery viewer: tap a photo to see it large; arrows or swipe to move, Esc or tap outside to close.
  var walls = document.querySelectorAll("[data-lightbox]");
  if (walls.length && window.HTMLDialogElement) {
    var shots = [];
    walls.forEach(function (wall) {
      wall.querySelectorAll("figure img").forEach(function (img) { shots.push(img); });
    });
    var box = document.createElement("dialog");
    box.className = "lightbox";
    box.setAttribute("aria-label", "Photo viewer");
    box.innerHTML = '<p class="lightbox-cap"></p>' +
      '<button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous photo">&#8592;</button>' +
      '<button type="button" class="lightbox-btn lightbox-next" aria-label="Next photo">&#8594;</button>' +
      '<button type="button" class="lightbox-btn lightbox-close" aria-label="Close">&#10005;</button>';
    document.body.appendChild(box);
    var big = document.createElement("img"), cap = box.querySelector(".lightbox-cap"), at = 0;
    function show(i) {
      at = (i + shots.length) % shots.length;
      if (!big.parentNode) { box.insertBefore(big, cap); }
      big.src = shots[at].currentSrc || shots[at].src;
      big.alt = shots[at].alt;
      cap.textContent = shots[at].alt;
    }
    shots.forEach(function (img, i) {
      var fig = img.closest("figure");
      fig.tabIndex = 0;
      fig.setAttribute("role", "button");
      fig.setAttribute("aria-label", "View larger: " + img.alt);
      function open() { show(i); box.showModal(); }
      fig.addEventListener("click", open);
      fig.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
      });
    });
    box.querySelector(".lightbox-prev").addEventListener("click", function () { show(at - 1); });
    box.querySelector(".lightbox-next").addEventListener("click", function () { show(at + 1); });
    box.querySelector(".lightbox-close").addEventListener("click", function () { box.close(); });
    box.addEventListener("click", function (e) { if (e.target === box) { box.close(); } });
    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { show(at - 1); }
      if (e.key === "ArrowRight") { show(at + 1); }
    });
    var startX = null;
    box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null) { return; }
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) { show(dx < 0 ? at + 1 : at - 1); }
      startX = null;
    });
  }

  // Reel videos are large, so each one loads and plays only when it is about to scroll into view,
  // and pauses when it leaves. Visitors who prefer reduced motion see the still poster only.
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lazyVideos = document.querySelectorAll("video[data-lazy-video]");

  if (reducedMotion) {
    lazyVideos.forEach(function (video) {
      video.removeAttribute("loop");
    });
  } else if ("IntersectionObserver" in window) {
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        if (entry.isIntersecting) {
          var started = video.play();
          if (started && started.catch) {
            started.catch(function () {});
          }
        } else {
          video.pause();
        }
      });
    }, { rootMargin: "200px 0px" });
    lazyVideos.forEach(function (video) {
      videoObserver.observe(video);
    });
  } else {
    lazyVideos.forEach(function (video) {
      var started = video.play();
      if (started && started.catch) {
        started.catch(function () {});
      }
    });
  }

  // Header hours: the markup carries the full weekly hours as plain text; this swaps in today's hours.
  var hoursEls = document.querySelectorAll("[data-hours-today]");
  if (hoursEls.length) {
    var day;
    try {
      day = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Africa/Johannesburg" }).format(new Date());
    } catch (e) {
      day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()];
    }
    var weekend = day === "Sat" || day === "Sun";
    hoursEls.forEach(function (el) {
      el.textContent = "Today " + (weekend ? "08:00 to 15:00" : "08:00 to 17:00");
    });
  }

  // Headlight before/after: moves only when dragged or used with the keyboard. Nothing animates or follows scroll.
  var cmp = document.getElementById("headlightCompare");
  var handle = cmp && cmp.querySelector(".ba-handle");
  if (cmp && handle) {
    var pos = 50;
    var setPos = function (p) {
      pos = Math.max(0, Math.min(100, p));
      var r = Math.round(pos);
      cmp.style.setProperty("--x", pos + "%");
      handle.setAttribute("aria-valuenow", String(r));
      handle.setAttribute("aria-valuetext", r + "% before, " + (100 - r) + "% after");
    };
    var fromEvent = function (e) {
      var box = cmp.getBoundingClientRect();
      setPos(((e.clientX - box.left) / box.width) * 100);
    };
    cmp.classList.add("is-live");
    handle.hidden = false;
    setPos(50);
    var dragging = false;
    cmp.addEventListener("pointerdown", function (e) {
      dragging = true;
      if (cmp.setPointerCapture) { cmp.setPointerCapture(e.pointerId); }
      fromEvent(e);
    });
    cmp.addEventListener("pointermove", function (e) { if (dragging) { fromEvent(e); } });
    var stopDrag = function () { dragging = false; };
    cmp.addEventListener("pointerup", stopDrag);
    cmp.addEventListener("pointercancel", stopDrag);
    handle.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowLeft" || k === "ArrowDown") { setPos(pos - 5); }
      else if (k === "ArrowRight" || k === "ArrowUp") { setPos(pos + 5); }
      else if (k === "PageDown") { setPos(pos - 10); }
      else if (k === "PageUp") { setPos(pos + 10); }
      else if (k === "Home") { setPos(0); }
      else if (k === "End") { setPos(100); }
      else { return; }
      e.preventDefault();
    });
  }
})();
