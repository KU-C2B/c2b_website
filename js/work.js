document.querySelectorAll(".cover-carousel").forEach((carousel) => {
  const track = carousel.querySelector(".cover-track");
  const controls = carousel.querySelector(".cover-controls");
  const previous = controls.querySelector('[data-step="-1"]');
  const next = controls.querySelector('[data-step="1"]');

  if (track.children.length < 2) return;

  const covers = track.querySelectorAll("figure img");
  let updatePending = false;

  function updateCarousel() {
    updatePending = false;
    const width = track.clientWidth;
    if (!width) return;

    const offset = track.scrollLeft;
    const end = track.scrollWidth - width;
    previous.setAttribute("aria-disabled", String(offset <= 1));
    next.setAttribute("aria-disabled", String(offset >= end - 1));

    const position = offset / width;
    covers.forEach((cover, index) => {
      const distance = Math.abs(position - index);
      const progress = distance <= 1 / width ? 0 : Math.min(distance * 2, 1);
      const scale = (1 - 0.1 * progress).toFixed(3);
      if (cover.style.getPropertyValue("--cover-scale") !== scale) {
        cover.style.setProperty("--cover-scale", scale);
      }
    });
  }

  function scheduleUpdate() {
    if (updatePending) return;
    updatePending = true;
    requestAnimationFrame(updateCarousel);
  }

  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-step]");
    if (!button || button.getAttribute("aria-disabled") === "true") return;

    const width = track.clientWidth;
    const current = Math.round(track.scrollLeft / width);
    track.scrollTo({ left: (current + Number(button.dataset.step)) * width });
  });

  track.addEventListener("scroll", scheduleUpdate, { passive: true });
  new ResizeObserver(scheduleUpdate).observe(track);

  updateCarousel();
  controls.hidden = false;
});