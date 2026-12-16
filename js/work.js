document.querySelectorAll(".cover-carousel").forEach((carousel) => {
  const track = carousel.querySelector(".cover-track");
  const controls = carousel.querySelector(".cover-controls");
  const previous = controls.querySelector('[data-step="-1"]');
  const next = controls.querySelector('[data-step="1"]');

  if (track.children.length < 2) return;

  const slides = Array.from(track.children);
  let updatePending = false;

  function updateCarousel() {
    updatePending = false;
    const slideWidth = slides[0].getBoundingClientRect().width;
    if (!slideWidth) return;

    const offset = track.scrollLeft;
    const end = track.scrollWidth - track.clientWidth;
    previous.setAttribute("aria-disabled", String(offset <= 1));
    next.setAttribute("aria-disabled", String(offset >= end - 1));

    const position = offset / slideWidth;
    const activeIndex = Math.round(position);
    slides.forEach((slide, index) => {
      const distance = Math.abs(position - index);
      slide.toggleAttribute("data-off-center", index !== activeIndex);
      slide.toggleAttribute("data-neighbor", Math.abs(index - activeIndex) === 1);
      const previewScale = (1 - 0.32 * Math.min(distance, 1)).toFixed(3);
      slide.style.setProperty("--cover-scroll-scale", previewScale);
    });

    const distance = Math.abs(position - activeIndex);
    const progress = distance <= 1 / slideWidth ? 0 : distance * 2;
    const scale = (1 - 0.1 * progress).toFixed(3);
    track.style.setProperty("--cover-scale", scale);
  }

  function scheduleUpdate() {
    if (updatePending) return;
    updatePending = true;
    requestAnimationFrame(updateCarousel);
  }

  function moveBy(step) {
    const slideWidth = slides[0].getBoundingClientRect().width;
    if (!slideWidth) return;

    const current = Math.round(track.scrollLeft / slideWidth);
    track.scrollTo({ left: (current + step) * slideWidth });
  }

  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-step]");
    if (!button || button.getAttribute("aria-disabled") === "true") return;

    moveBy(Number(button.dataset.step));
  });

  track.addEventListener("keydown", (event) => {
    if (event.target !== track || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    moveBy(event.key === "ArrowLeft" ? -1 : 1);
  });

  track.addEventListener("click", (event) => {
    if (!matchMedia("(min-width: 900px)").matches) return;

    const cover = event.target.closest("figure[data-neighbor] img");
    if (!cover) return;

    const slide = cover.closest("figure");
    const slideWidth = slides[0].getBoundingClientRect().width;
    track.scrollTo({ left: slides.indexOf(slide) * slideWidth });
  });

  track.addEventListener("scroll", scheduleUpdate, { passive: true });
  new ResizeObserver(scheduleUpdate).observe(track);

  updateCarousel();
  controls.hidden = false;
});