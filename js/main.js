document.documentElement.classList.add("js-ready");
document.addEventListener("DOMContentLoaded", () => {
  const nav = document.getElementById("mainNav");
  const navLinks = document.querySelectorAll("#navMenu .nav-link, #navMenu .nav-cta");
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const updateNav = () => nav?.classList.toggle("scrolled", window.scrollY > 35);
  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  navLinks.forEach(link => link.addEventListener("click", () => {
    const menu = document.getElementById("navMenu");
    if (menu?.classList.contains("show") && window.bootstrap) {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  }));

  // Expandable quick-links control. The Call and WhatsApp actions stay visible at all times.
  const quickContact = document.querySelector(".quick-contact");
  const socialToggle = document.getElementById("socialToggle");
  const extraLinks = document.getElementById("socialExtraLinks");

  const setQuickLinksOpen = (open) => {
    if (!quickContact || !socialToggle || !extraLinks) return;
    quickContact.classList.toggle("is-open", open);
    socialToggle.setAttribute("aria-expanded", String(open));
    socialToggle.setAttribute("aria-label", open ? "Close extra links" : "Open social links");
    extraLinks.setAttribute("aria-hidden", String(!open));
    socialToggle.innerHTML = open
      ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
      : '<i class="fa-solid fa-plus" aria-hidden="true"></i>';
    extraLinks.querySelectorAll("a").forEach(link => {
      link.tabIndex = open ? 0 : -1;
    });
  };

  setQuickLinksOpen(false);
  socialToggle?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    setQuickLinksOpen(!quickContact.classList.contains("is-open"));
  });

  document.addEventListener("click", (event) => {
    if (quickContact && !quickContact.contains(event.target)) {
      setQuickLinksOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setQuickLinksOpen(false);
  });

  // GSAP entrance and scroll animations, with a no-library fallback.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.gsap && window.ScrollTrigger && !reducedMotion) {
    gsap.registerPlugin(ScrollTrigger);
    const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    heroTimeline
      .fromTo(".hero-section .eyebrow", { y: 22, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: .7, delay: .1
      })
      .fromTo(".hero-title", { y: 35, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 1
      }, "-=.35")
      .fromTo(".hero-copy, .hero-actions, .hero-proof", { y: 22, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: .8, stagger: .14, ease: "power2.out"
      }, "-=.45")
      .fromTo(".hero-visual", { y: 24, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: .8
      }, "-=.8")
      .fromTo(".visual-glass", { y: 35, rotation: 6, autoAlpha: 0 }, {
        y: 0, rotation: 2, autoAlpha: 1, duration: 1.1
      }, "-=.65");

    gsap.utils.toArray(".reveal").filter(el => !el.closest(".hero-section")).forEach(el => {
      gsap.fromTo(el, { y: 24, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: .8, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });
    gsap.to(".orb-one", { y: 35, x: -15, ease: "none", scrollTrigger: {
      trigger: ".hero-section", start: "top top", end: "bottom top", scrub: true
    }});
  } else {
    document.querySelectorAll(".reveal").forEach(el => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }

  const form = document.getElementById("enquiryForm");
  const phone = document.getElementById("phone");
  const status = document.getElementById("formStatus");

  phone?.addEventListener("input", () => {
    phone.value = phone.value.replace(/\D/g, "").slice(0, 10);
    phone.classList.remove("is-invalid");
  });

  form?.addEventListener("submit", event => {
    event.preventDefault();
    status.textContent = "";
    const fields = [
      document.getElementById("fullName"),
      phone,
      document.getElementById("service"),
      document.getElementById("message"),
      document.getElementById("consent")
    ];
    let valid = true;
    fields.forEach(field => {
      if (!field) return;
      const fieldValid = field.type === "checkbox" ? field.checked : field.checkValidity();
      field.classList.toggle("is-invalid", !fieldValid);
      if (!fieldValid) valid = false;
    });
    if (!valid) {
      status.textContent = "Please review the highlighted fields and try again.";
      const firstInvalid = form.querySelector(".is-invalid");
      firstInvalid?.focus();
      return;
    }

    const name = document.getElementById("fullName").value.trim();
    const mobile = phone.value.trim();
    const service = document.getElementById("service").value;
    const preferred = document.getElementById("preferredTime").value;
    const message = document.getElementById("message").value.trim();

    const whatsappMessage = [
      "Hello Dr. Devanshi's Multicare Clinic,",
      "",
      "I would like to make an enquiry.",
      `Name: ${name}`,
      `Mobile: ${mobile}`,
      `Service: ${service}`,
      `Preferred contact time: ${preferred}`,
      `Message: ${message}`,
      "",
      "Please let me know the next steps. Thank you."
    ].join("\n");

    const whatsappUrl = "https://wa.me/917622911028?text=" + encodeURIComponent(whatsappMessage);
    status.textContent = "Opening WhatsApp with your enquiry. Please press Send in WhatsApp to complete it.";
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });

  form?.querySelectorAll("input,select,textarea").forEach(field => {
    field.addEventListener("input", () => field.classList.remove("is-invalid"));
    field.addEventListener("change", () => field.classList.remove("is-invalid"));
  });
});
