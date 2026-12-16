const mobileHeadings = matchMedia("(max-width: 767px)");
const headings = document.querySelectorAll("main h1:not(.h1-custom, .h1-wrap, :has(img))");

function fitHeading(heading) {
  if (!mobileHeadings.matches) {
    heading.style.removeProperty("font-size");
    return;
  }

  const box = heading.getBoundingClientRect();
  if (!box.width) return;
  const rightEdge = box.right - parseFloat(getComputedStyle(heading).paddingRight);
  const text = document.createRange();
  text.selectNodeContents(heading);

  function fits(size) {
    heading.style.fontSize = size + "px";
    return text.getBoundingClientRect().right <= rightEdge;
  }

  const maxSize = 30;
  if (fits(maxSize)) return;

  // Find the largest whole-pixel size that fits, including the flex gap and icon.
  let min = 1;
  let max = maxSize - 1;
  while (min < max) {
    const size = Math.ceil((min + max) / 2);
    if (fits(size)) min = size;
    else max = size - 1;
  }
  heading.style.fontSize = min + "px";
}

function fitHeadings() {
  headings.forEach(fitHeading);
}

const widths = new WeakMap();
let pendingFrame;
const observer = new ResizeObserver((entries) => {
  let resized = false;
  for (const { target, contentRect } of entries) {
    if (widths.get(target) !== contentRect.width) {
      widths.set(target, contentRect.width);
      resized = true;
    }
  }

  if (resized && pendingFrame === undefined) {
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = undefined;
      fitHeadings();
    });
  }
});

fitHeadings();
headings.forEach((heading) => observer.observe(heading));
mobileHeadings.addEventListener("change", fitHeadings);
document.fonts.ready.then(fitHeadings);
