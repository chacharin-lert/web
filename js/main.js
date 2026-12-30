(function () {
  "use strict";

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------------- Mobile nav toggle ---------------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  navToggle.addEventListener("click", function () {
    var isOpen = navLinks.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  });

  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });

  /* ---------------- Sticky nav shadow + scroll progress ---------------- */
  var siteNav = document.getElementById("siteNav");
  var progressBar = document.getElementById("progressBar");

  function onScroll() {
    siteNav.classList.toggle("is-scrolled", window.scrollY > 8);

    var doc = document.documentElement;
    var scrollTop = window.scrollY;
    var scrollHeight = doc.scrollHeight - doc.clientHeight;
    var pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    progressBar.style.width = pct + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- Scroll reveal ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------- Nav links + progress dots active state ---------------- */
  var navAnchorLinks = document.querySelectorAll('a[data-nav]');
  var dots = document.querySelectorAll(".dot");
  var trackedSections = ["about", "education", "contribution", "hall-of-fame", "lessons", "rates", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setActive(id) {
    navAnchorLinks.forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
    });
    dots.forEach(function (d) {
      d.classList.toggle("is-active", d.dataset.dot === id);
    });
  }

  if ("IntersectionObserver" in window && trackedSections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    trackedSections.forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------------- Lazy-load Facebook post embeds ---------------- */
  // fbAsyncInit is optional and NOT used to gate readiness below: the SDK
  // <script> tag is async and can finish loading (and check for
  // window.fbAsyncInit) before this file has even run, so waiting on that
  // hook to fire is a race that can silently never resolve. FB.XFBML.parse
  // itself works fine without FB.init ever having run, so readiness is
  // just "does window.FB.XFBML.parse exist yet", checked by polling.
  window.fbAsyncInit = function () {
    FB.init({ xfbml: false, version: "v19.0" });
  };

  function watchForFbLoad(slot, attemptsLeft) {
    var iframe = slot.querySelector("iframe");
    if (iframe) {
      // The iframe's own `load` event is the real "finished loading"
      // signal - reveal the embed the moment it fires instead of guessing
      // a fixed delay that leaves the loading label showing (or hides it
      // too early) regardless of how long Facebook actually took.
      iframe.addEventListener("load", function () {
        slot.classList.add("fb-loaded");
      });
      // Belt-and-braces: some browsers won't (re)fire `load` if the iframe
      // had already started rendering before this listener was attached.
      setTimeout(function () { slot.classList.add("fb-loaded"); }, 1500);
      return;
    }
    if (attemptsLeft > 0) {
      setTimeout(function () { watchForFbLoad(slot, attemptsLeft - 1); }, 200);
    } else {
      slot.classList.add("fb-failed");
    }
  }

  function parseFbSlotWhenReady(slot, attemptsLeft) {
    if (window.FB && window.FB.XFBML && window.FB.XFBML.parse) {
      window.FB.XFBML.parse(slot);
      // Poll up to ~3s for FB to insert the iframe.
      watchForFbLoad(slot, 15);
    } else if (attemptsLeft > 0) {
      setTimeout(function () { parseFbSlotWhenReady(slot, attemptsLeft - 1); }, 200);
    } else {
      slot.classList.add("fb-failed");
    }
  }

  function loadFbPost(slot) {
    if (slot.dataset.loaded === "true") return;
    slot.dataset.loaded = "true";

    var href = slot.dataset.fbHref;
    // The fb-post plugin needs a real pixel width (350-750); it does not
    // understand data-width="auto" and silently renders a 0-width iframe
    // with a runaway height if given it. Measure the slot instead.
    var availWidth = Math.round(slot.clientWidth) || 500;
    var width = Math.max(350, Math.min(750, availWidth));

    var postDiv = document.createElement("div");
    postDiv.className = "fb-post";
    postDiv.setAttribute("data-href", href);
    postDiv.setAttribute("data-width", String(width));
    postDiv.setAttribute("data-show-text", "false");

    // On narrow phones the card is narrower than FB's 350px floor, so the
    // embed would otherwise get clipped by .fb-post-slot's overflow:hidden.
    // `zoom` (unlike transform:scale) rescales layout, not just paint, so
    // the shrunk embed's box - and the slot's height around it - both
    // shrink to match, instead of leaving cropped or blank space.
    // Applied to `slot`, not `postDiv`: FB.XFBML.parse rebuilds the
    // contents of postDiv (and drops any inline style on it), but never
    // touches the slot element itself.
    if (availWidth < width) {
      slot.style.zoom = String(availWidth / width);
    }

    slot.insertBefore(postDiv, slot.firstChild);

    // Poll up to ~8s (40 x 200ms) for the SDK to finish loading.
    parseFbSlotWhenReady(slot, 40);
  }

  var fbSlots = document.querySelectorAll(".fb-post-slot");
  if ("IntersectionObserver" in window) {
    var fbObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            loadFbPost(entry.target);
            fbObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "400px 0px" }
    );
    fbSlots.forEach(function (slot) { fbObserver.observe(slot); });
  } else {
    fbSlots.forEach(loadFbPost);
  }
})();
