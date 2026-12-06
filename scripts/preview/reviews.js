{
  const reviews = document.querySelector(".review-section");
  const rail = reviews.querySelector(".review-rail");
  const cards = [...reviews.querySelectorAll(".review-card")];
  const filters = [...reviews.querySelectorAll("[data-filter]")];
  const arrows = [...reviews.querySelectorAll("[data-review-scroll]")];
  const status = reviews.querySelector(".review-status");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const motionAllowed = () => !reducedMotion.matches
    && !document.documentElement.hasAttribute("data-motion-paused");

  function updateArrows() {
    const position = rail.scrollLeft;
    const atEdge = [position <= 1, position + rail.clientWidth >= rail.scrollWidth - 1];
    arrows.forEach((arrow, index) => {
      const state = String(atEdge[index]);
      if (arrow.getAttribute("aria-disabled") !== state) arrow.setAttribute("aria-disabled", state);
    });
  }

  function changeFilter(selected) {
    const category = selected.dataset.filter;
    const shown = cards.filter(card => category === "all" || card.dataset.category === category);
    for (const card of cards) {
      card.getAnimations?.().forEach(animation => animation.cancel());
      card.hidden = !shown.includes(card);
    }
    for (const filter of filters) filter.setAttribute("aria-pressed", String(filter === selected));
    rail.scrollTo({ left: 0, behavior: "instant" });
    status.textContent = `Показано ${shown.length} из ${cards.length}`;
    if (motionAllowed() && Element.prototype.animate) {
      const end = rail.scrollLeft + rail.clientWidth;
      shown.filter(card => card.offsetLeft < end).forEach((card, index) => {
        card.animate([{ opacity: 0.6, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], {
          duration: 230, delay: index * 36, fill: "backwards", easing: "ease-out",
        });
      });
    }
    updateArrows();
  }

  function moveRail(direction) {
    const card = cards.find(item => !item.hidden);
    const gap = Number.parseFloat(getComputedStyle(card.parentElement).columnGap) || 0;
    const step = card.getBoundingClientRect().width + gap;
    rail.scrollBy({ left: step * direction, behavior: motionAllowed() ? "smooth" : "instant" });
  }

  for (const filter of filters) filter.addEventListener("click", () => changeFilter(filter));
  for (const arrow of arrows) arrow.addEventListener("click", () => {
    if (arrow.getAttribute("aria-disabled") !== "true") moveRail(Number(arrow.dataset.reviewScroll));
  });
  rail.addEventListener("keydown", event => {
    if (event.target !== rail || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    moveRail(event.key === "ArrowRight" ? 1 : -1);
  });
  rail.addEventListener("scroll", updateArrows, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(updateArrows).observe(rail);
  else addEventListener("resize", updateArrows);
  reviews.querySelector(".review-toolbar").hidden = false;
  updateArrows();

  const dialog = reviews.querySelector("dialog");
  if (typeof dialog.showModal === "function") {
    const viewport = dialog.querySelector(".review-dialog__image");
    const zoom = dialog.querySelector(".review-zoom");
    const fullImage = dialog.querySelector(".review-full-image");
    const image = document.createElement("img");
    image.decoding = "async";
    viewport.append(image);
    let opener;

    function setZoom(zoomed) {
      viewport.toggleAttribute("data-zoomed", zoomed);
      zoom.setAttribute("aria-pressed", String(zoomed));
      if (!zoomed) viewport.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    for (const link of reviews.querySelectorAll(".review-source")) {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;
        const card = link.closest(".review-card");
        const quote = card.querySelector("blockquote").textContent.trim();
        const date = card.querySelector(".review-date").textContent;
        const score = card.querySelector(".review-stars [role=img]").getAttribute("aria-label");
        image.alt = `Обезличенный скриншот отзыва. ${date}. Оценка ${score}. ${quote}`;
        image.src = link.href;
        fullImage.href = link.href;
        setZoom(false);
        dialog.showModal();
        event.preventDefault();
        opener = link;
      });
    }
    zoom.addEventListener("click", () => setZoom(zoom.getAttribute("aria-pressed") !== "true"));
    dialog.addEventListener("close", () => {
      image.removeAttribute("src");
      opener?.focus({ preventScroll: true });
    });
  }
}
