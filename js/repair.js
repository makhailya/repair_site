const header = document.querySelector(".site-header");
const nav = document.querySelector("#site-nav");
const menu = document.querySelector(".menu-toggle");
const links = [...nav.querySelectorAll("a[href^='#']")];
const sections = links.map(link => document.querySelector(link.hash));
const compact = matchMedia("(max-width: 859px)");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.toggleAttribute("data-collapsed", compact.matches && !open);
}

menu.hidden = false;
setMenu(false);
compact.addEventListener("change", () => {
  const focusInMenu = nav.contains(document.activeElement);
  setMenu(false);
  if (compact.matches && focusInMenu) menu.focus();
});
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") === "false";
  setMenu(open);
  if (open) links[0].focus();
});
header.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", event => {
  if (menu.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) setMenu(false);
});
header.addEventListener("focusout", event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
links.forEach((link, index) => {
  link.addEventListener("click", event => {
    if (!compact.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    setMenu(false);
    sections[index].setAttribute("tabindex", "-1");
    sections[index].focus({ preventScroll: true });
  });
});

let scrollFrame = 0;
function updateNavigation() {
  scrollFrame = 0;
  const marker = header.offsetHeight + Math.min(innerHeight * 0.26, 160);
  let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    active = sections.length - 1;
  }
  header.classList.toggle("is-scrolled", scrollY > 24);
  links.forEach((link, index) => {
    if (index === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function scheduleNavigation() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNavigation);
}

addEventListener("scroll", scheduleNavigation, { passive: true });
addEventListener("resize", scheduleNavigation);
addEventListener("pageshow", scheduleNavigation);
scheduleNavigation();

function startCircuitLights(stage) {
  if (!CSS.supports("width", "1cqw") || !Element.prototype.animate) return [];

  const { width, height } = stage.querySelector(".hero-art").viewBox.baseVal;
  const animations = [...stage.querySelectorAll(".circuit-light")].map((light, index) => {
    const trace = document.getElementById(`trace-${light.dataset.trace}`);
    const length = trace.getTotalLength();
    // Sample the SVG paths once. The browser moves small HTML layers along
    // those points without repainting the SVG or measuring it on every frame.
    const frames = Array.from({ length: 97 }, (_, step) => {
      const progress = step / 96;
      const point = trace.getPointAtLength(length * progress);
      return {
        transform: `translate3d(${point.x / width * 100}cqw, ${point.y / height * 100}cqh, 0)`,
        opacity: Math.min(1, progress * 13, (1 - progress) * 13),
      };
    });
    return light.animate(frames, {
      duration: 10500 + index * 1900,
      delay: -2100 - index * 2200,
      iterations: Infinity,
    });
  });
  stage.setAttribute("data-circuit-ready", "");
  return animations;
}

if ("IntersectionObserver" in window) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const toggle = document.querySelector(".motion-toggle");
  const regions = [...document.querySelectorAll("[data-motion]")];
  const hero = document.querySelector(".hero");
  const heroVisual = hero.querySelector("[data-motion]");
  const visible = new Set();
  let circuitLights;
  let paused = false;
  let pointerFrame = 0;
  const motionKey = "repair.decorativeMotion";

  try {
    paused = localStorage.getItem(motionKey) === "paused";
  } catch {
    // The control still works for the current page when storage is disabled.
  }

  function resetPointer() {
    cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    heroVisual.style.removeProperty("--move-x");
    heroVisual.style.removeProperty("--move-y");
  }

  function syncMotion() {
    const enabled = !reduced.matches && !paused;
    document.documentElement.toggleAttribute("data-motion-paused", !enabled);
    toggle.hidden = reduced.matches;
    toggle.setAttribute("aria-pressed", String(enabled));
    for (const region of regions) {
      const running = enabled && !document.hidden && visible.has(region);
      if (running) region.setAttribute("data-motion-ready", "");
      region.toggleAttribute("data-motion-running", running);
    }
    const heroRunning = heroVisual.hasAttribute("data-motion-running");
    if (heroRunning) circuitLights ??= startCircuitLights(heroVisual);
    for (const light of circuitLights ?? []) {
      if (heroRunning && light.playState === "paused") light.play();
      if (!heroRunning && light.playState === "running") light.pause();
    }
    if (!heroRunning || !finePointer.matches) resetPointer();
  }

  const motionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    syncMotion();
  });
  regions.forEach(region => motionObserver.observe(region));

  toggle.addEventListener("click", () => {
    paused = !paused;
    try {
      localStorage.setItem(motionKey, paused ? "paused" : "playing");
    } catch {
      // Storage is optional.
    }
    syncMotion();
  });
  document.addEventListener("visibilitychange", syncMotion);
  reduced.addEventListener("change", syncMotion);
  finePointer.addEventListener("change", syncMotion);
  syncMotion();

  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!paused && !reduced.matches && !document.hidden) {
        entry.target.setAttribute("data-entered", "");
      }
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  document.querySelectorAll("[data-reveal]").forEach(node => revealObserver.observe(node));

  hero.addEventListener("pointermove", event => {
    if (pointerFrame || !finePointer.matches || event.pointerType !== "mouse"
      || !heroVisual.hasAttribute("data-motion-running")) return;
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      const rect = hero.getBoundingClientRect();
      heroVisual.style.setProperty("--move-x", `${((event.clientX - rect.left) / rect.width - 0.5) * 14}px`);
      heroVisual.style.setProperty("--move-y", `${((event.clientY - rect.top) / rect.height - 0.5) * 10}px`);
    });
  }, { passive: true });
  hero.addEventListener("pointerleave", resetPointer);
}
