document.querySelectorAll(".cover-carousel").forEach((carousel) => {
  const track = carousel.querySelector(".cover-track");
  const controls = carousel.querySelector(".cover-controls");
  const previous = controls.querySelector('[data-step="-1"]');
  const next = controls.querySelector('[data-step="1"]');

  if (track.children.length < 2) return;

  function updateControls() {
    const end = track.scrollWidth - track.clientWidth;
    previous.setAttribute("aria-disabled", String(track.scrollLeft <= 1));
    next.setAttribute("aria-disabled", String(track.scrollLeft >= end - 1));
  }

  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-step]");
    if (!button || button.getAttribute("aria-disabled") === "true") return;

    const width = track.clientWidth;
    const current = Math.round(track.scrollLeft / width);
    track.scrollTo({ left: (current + Number(button.dataset.step)) * width });
  });

  track.addEventListener("scroll", updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);

  updateControls();
  controls.hidden = false;
});