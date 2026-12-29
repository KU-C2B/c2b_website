const character = document.querySelector(".muroto-mia-bottom");
const heroImage = document.querySelector(".home-hero");

const characterObserver = new IntersectionObserver(([entry]) => {
  character.hidden = entry.boundingClientRect.bottom > 0;
});
characterObserver.observe(heroImage);
