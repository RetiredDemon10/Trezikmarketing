/* =========================================================
   Trezik® — interaction layer
   ========================================================= */

(() => {
  "use strict";

  const html = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress-bar");
  const loader = document.getElementById("loader");
  const loaderCount = document.getElementById("loader-count");

  /* ---------- Loader ---------- */

  let loaderDone = false;

  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;

    if (loader) loader.classList.add("is-done");
    window.setTimeout(() => {
      body.classList.remove("is-loading");
      body.classList.add("is-ready");
    }, 90);

    window.setTimeout(() => {
      if (loader && loader.parentNode) loader.remove();
    }, 1000);
  }

  if (loader) {
    const duration = reduceMotion ? 100 : 950;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.min(99, Math.round(eased * 100));

      if (loaderCount) {
        loaderCount.textContent = String(value).padStart(2, "0");
      }

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        if (loaderCount) loaderCount.textContent = "100";
        window.setTimeout(finishLoader, reduceMotion ? 0 : 170);
      }
    };

    requestAnimationFrame(tick);
    window.setTimeout(finishLoader, 3000);
  } else {
    body.classList.remove("is-loading");
    body.classList.add("is-ready");
  }

  /* ---------- Scroll progress, header, parallax ---------- */

  const parallaxItems = Array.from(document.querySelectorAll("[data-parallax]"));
  const heroCopy = document.querySelector(".hero-copy");
  const heroVisual = document.querySelector(".hero-visual");
  let scrollTicking = false;

  function updateParallax() {
    if (reduceMotion) return;

    const viewportHeight = window.innerHeight;

    parallaxItems.forEach((item) => {
      const rect = item.getBoundingClientRect();

      if (rect.bottom < -200 || rect.top > viewportHeight + 200) return;

      const speed = parseFloat(item.dataset.parallax) || 0.08;
      const centerOffset = rect.top + rect.height / 2 - viewportHeight / 2;
      const maxOffset = rect.height * 0.055;
      const offset = Math.max(-maxOffset, Math.min(maxOffset, -centerOffset * speed));

      item.style.setProperty("--py", `${offset.toFixed(2)}px`);
    });
  }

  function updateScroll() {
    const y = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle("is-scrolled", y > 24);

    if (progressBar) {
      const progress = maxScroll > 0 ? Math.min(Math.max(y / maxScroll, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${progress})`;
    }

    if (!reduceMotion && window.innerWidth > 900) {
      const shift = Math.min(y, window.innerHeight);
      if (heroCopy) heroCopy.style.transform = `translate3d(0, ${(shift * 0.055).toFixed(2)}px, 0)`;
      if (heroVisual) heroVisual.style.transform = `translate3d(0, ${(shift * 0.11).toFixed(2)}px, 0)`;
    } else {
      if (heroCopy) heroCopy.style.transform = "";
      if (heroVisual) heroVisual.style.transform = "";
    }

    updateParallax();
  }

  function requestScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateScroll();
      scrollTicking = false;
    });
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  updateScroll();

  /* ---------- Reveal on scroll ---------- */

  const reveals = Array.from(document.querySelectorAll("[data-reveal]"));

  if (!("IntersectionObserver" in window) || reduceMotion) {
    reveals.forEach((element) => element.classList.add("is-in"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -7% 0px",
      }
    );

    reveals.forEach((element) => revealObserver.observe(element));
  }

  /* ---------- Animated counters ---------- */

  const counters = Array.from(document.querySelectorAll("[data-counter]"));

  function setCounterFinal(element) {
    const target = parseFloat(element.dataset.counter);
    const decimals = parseInt(element.dataset.decimals || "0", 10);
    element.textContent = target.toFixed(decimals);
  }

  function animateCounter(element) {
    const target = parseFloat(element.dataset.counter);
    const decimals = parseInt(element.dataset.decimals || "0", 10);
    const duration = 1550;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      element.textContent = (target * eased).toFixed(decimals);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        element.textContent = target.toFixed(decimals);
      }
    };

    requestAnimationFrame(step);
  }

  if (counters.length) {
    if (!("IntersectionObserver" in window) || reduceMotion) {
      counters.forEach(setCounterFinal);
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.65 }
      );

      counters.forEach((counter) => counterObserver.observe(counter));
    }
  }

  /* ---------- Services accordion ---------- */

  const serviceItems = Array.from(document.querySelectorAll(".service-item"));

  serviceItems.forEach((item) => {
    const trigger = item.querySelector(".service-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const wasOpen = item.classList.contains("is-open");

      serviceItems.forEach((other) => {
        if (other === item) return;
        other.classList.remove("is-open");
        const otherTrigger = other.querySelector(".service-trigger");
        if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
      });

      item.classList.toggle("is-open", !wasOpen);
      trigger.setAttribute("aria-expanded", String(!wasOpen));
    });
  });

  /* ---------- Floating service preview ---------- */

  const preview = document.getElementById("service-preview");

  if (preview && finePointer && !reduceMotion) {
    const previewImage = preview.querySelector("img");
    let previewVisible = false;

    serviceItems.forEach((item) => {
      item.addEventListener("pointerenter", () => {
        const source = item.dataset.preview;
        if (source && previewImage) previewImage.src = source;
        preview.classList.add("is-visible");
        previewVisible = true;
      });

      item.addEventListener("pointerleave", () => {
        preview.classList.remove("is-visible");
        previewVisible = false;
      });

      item.addEventListener("pointermove", (event) => {
        if (!previewVisible) return;
        const halfWidth = preview.offsetWidth / 2 + 16;
        const halfHeight = preview.offsetHeight / 2 + 16;
        const x = Math.min(window.innerWidth - halfWidth, Math.max(halfWidth, event.clientX));
        const y = Math.min(window.innerHeight - halfHeight, Math.max(halfHeight, event.clientY));

        preview.style.left = `${x}px`;
        preview.style.top = `${y}px`;
      });
    });

    window.addEventListener(
      "scroll",
      () => {
        preview.classList.remove("is-visible");
        previewVisible = false;
      },
      { passive: true }
    );
  }

  /* ---------- Custom cursor ---------- */

  const cursor = document.getElementById("cursor");

  if (cursor && finePointer && !reduceMotion) {
    html.classList.add("has-cursor");

    const cursorLabel = cursor.querySelector(".cursor-label");
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let cursorX = pointerX;
    let cursorY = pointerY;
    let labelText = "";

    const renderCursor = () => {
      cursorX += (pointerX - cursorX) * 0.2;
      cursorY += (pointerY - cursorY) * 0.2;
      cursor.style.transform = `translate3d(${cursorX.toFixed(2)}px, ${cursorY.toFixed(2)}px, 0)`;
      requestAnimationFrame(renderCursor);
    };

    document.addEventListener("pointermove", (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;

      const target = event.target instanceof Element ? event.target.closest("[data-cursor]") : null;

      if (target) {
        const nextLabel = target.dataset.cursor || "View";
        if (nextLabel !== labelText) {
          labelText = nextLabel;
          if (cursorLabel) cursorLabel.textContent = labelText;
        }
        cursor.classList.add("is-active");
      } else {
        cursor.classList.remove("is-active");
        labelText = "";
      }
    });

    document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
    document.addEventListener("mouseenter", () => cursor.classList.remove("is-hidden"));

    renderCursor();
  }

  /* ---------- Magnetic buttons ---------- */

  if (finePointer && !reduceMotion) {
    const magneticItems = Array.from(document.querySelectorAll("[data-magnetic]"));

    magneticItems.forEach((item) => {
      item.addEventListener("pointermove", (event) => {
        const rect = item.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        item.style.transform = `translate3d(${(dx * 0.16).toFixed(2)}px, ${(dy * 0.16).toFixed(2)}px, 0)`;
      });

      item.addEventListener("pointerleave", () => {
        item.style.transform = "";
      });
    });
  }

  /* ---------- Mobile menu ---------- */

  const menuToggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("site-menu");
  const menuLabel = menuToggle ? menuToggle.querySelector(".menu-toggle-label") : null;
  let menuOpen = false;
  let previousFocus = null;

  function setMenu(open) {
    if (!menu || !menuToggle) return;

    menuOpen = open;
    body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
    menuToggle.classList.toggle("is-open", open);

    if (menuLabel) menuLabel.textContent = open ? "Close" : "Menu";

    if (open) {
      previousFocus = document.activeElement;
      window.setTimeout(() => {
        const firstLink = menu.querySelector("a[href]");
        if (firstLink) firstLink.focus({ preventScroll: true });
      }, 380);
    } else if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus({ preventScroll: true });
    }
  }

  if (menuToggle && menu) {
    menuToggle.addEventListener("click", () => setMenu(!menuOpen));

    menu.querySelectorAll("a[href]").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (!menuOpen) return;

      if (event.key === "Escape") {
        setMenu(false);
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(menu.querySelectorAll("a[href], button:not([disabled])"));
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900 && menuOpen) setMenu(false);
    });
  }

  /* ---------- Case study dialog ---------- */

  const projects = {
    muse: {
      title: "Muse & Mane",
      kicker: "Hair · Brand & Local Growth · 2025",
      intro: "A neighbourhood salon, booked six weeks out.",
      body: "Muse & Mane had the craft, the chairs and a loyal local following. What it lacked was a clear story and a system for reaching the clients who would travel for it. We rebuilt the positioning, art-directed a content library shot in-salon, and connected local search and paid social to a simpler booking journey.",
      results: [
        ["+312%", "Online bookings"],
        ["6 wks", "Average waitlist"],
      ],
      tags: ["Positioning", "Content", "Local Search", "Paid Social", "Booking Journey"],
      image: "assets/work-muse.jpg",
      alt: "A stylist shaping a client's hair in a dramatic, sunlit salon",
    },
    lumiere: {
      title: "Lumière Skin",
      kicker: "Skin · Content & Paid Social · 2025",
      intro: "Quiet weekdays, turned into a waitlist.",
      body: "Lumière had a treatment menu worth talking about, but its marketing was doing all the talking and none of the selling. We built a content system around visible results, sharpened the offer for first-time clients and retargeted warm visitors with a booking experience designed to remove hesitation.",
      results: [
        ["4.6×", "New client bookings"],
        ["-38%", "No-show rate"],
      ],
      tags: ["Content Strategy", "Art Direction", "Paid Social", "Offers", "Retention"],
      image: "assets/work-lumiere.jpg",
      alt: "A client receiving a facial treatment at Lumière Skin",
    },
    gloss: {
      title: "The Gloss Room",
      kicker: "Beauty · Identity & Booking Experience · 2024",
      intro: "A cult following, built close to home.",
      body: "The Gloss Room was known by its regulars and invisible to everyone else. We gave the salon a sharper identity, turned its nail artists into the face of the brand and rebuilt the path from social discovery to appointment. The result was a fuller diary without a single discount.",
      results: [
        ["2.4×", "Repeat visits"],
        ["92%", "Chair utilisation"],
      ],
      tags: ["Identity", "Social Content", "Website", "Booking Funnel", "Retention"],
      image: "assets/work-gloss.jpg",
      alt: "A manicure in progress at The Gloss Room",
    },
  };

  const dialog = document.getElementById("project-dialog");
  const dialogClose = document.getElementById("dialog-close");
  const dialogImage = document.getElementById("dialog-image");
  const dialogKicker = document.getElementById("dialog-kicker");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogIntro = document.getElementById("dialog-intro");
  const dialogBody = document.getElementById("dialog-body");
  const dialogResults = document.getElementById("dialog-results");
  const dialogTags = document.getElementById("dialog-tags");
  const dialogCta = document.getElementById("dialog-cta");
  const projectTriggers = Array.from(document.querySelectorAll("[data-project]"));

  let dialogTrigger = null;

  function openProject(key, trigger) {
    const project = projects[key];
    if (!dialog || !project) return;

    dialogTrigger = trigger || document.activeElement;

    if (dialogTitle) dialogTitle.textContent = project.title;
    if (dialogKicker) dialogKicker.textContent = project.kicker;
    if (dialogIntro) dialogIntro.textContent = project.intro;
    if (dialogBody) dialogBody.textContent = project.body;
    if (dialogImage) {
      dialogImage.src = project.image;
      dialogImage.alt = project.alt;
    }

    if (dialogResults) {
      dialogResults.innerHTML = project.results
        .map(
          ([value, label]) =>
            `<div class="dialog-result"><strong>${value}</strong><span>${label}</span></div>`
        )
        .join("");
    }

    if (dialogTags) {
      dialogTags.innerHTML = project.tags.map((tag) => `<li>${tag}</li>`).join("");
    }

    body.classList.add("modal-open");

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  if (dialog) {
    projectTriggers.forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        if (
          trigger.tagName === "A" &&
          (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        ) {
          return;
        }

        event.preventDefault();
        openProject(trigger.dataset.project, trigger);
      });
    });

    if (dialogClose) {
      dialogClose.addEventListener("click", () => dialog.close());
    }

    if (dialogCta) {
      dialogCta.addEventListener("click", () => {
        if (typeof dialog.close === "function" && dialog.open) dialog.close();
      });
    }

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      body.classList.remove("modal-open");
      if (dialogTrigger && typeof dialogTrigger.focus === "function") {
        dialogTrigger.focus({ preventScroll: true });
      }
    });
  }

  /* ---------- Contact form ---------- */

  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const data = new FormData(contactForm);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const company = String(data.get("company") || "").trim();
      const brief = String(data.get("brief") || "").trim();

      const subject = encodeURIComponent(`Salon growth enquiry — ${name || "New project"}`);
      const message = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}${company ? `\nCompany: ${company}` : ""}\n\n${brief}`
      );

      if (formStatus) formStatus.textContent = "Opening your email app…";
      window.location.href = `mailto:hello@trezik.studio?subject=${subject}&body=${message}`;
    });
  }

  /* ---------- Footer time & year ---------- */

  const timeElement = document.getElementById("lagos-time");
  const yearElements = Array.from(document.querySelectorAll("[data-year]"));

  function updateLagosTime() {
    if (!timeElement) return;

    try {
      const formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Lagos",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      timeElement.textContent = formatter.format(new Date());
    } catch (error) {
      timeElement.textContent = "00:00";
    }
  }

  updateLagosTime();
  window.setInterval(updateLagosTime, 30000);

  yearElements.forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
