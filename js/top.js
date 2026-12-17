const character = document.querySelector(".muroto-mia-bottom");
const headerImage = document.querySelector(".has-header-image .logo");

const characterObserver = new IntersectionObserver(([entry]) => {
  character.hidden = entry.boundingClientRect.bottom > 0;
});
characterObserver.observe(headerImage);
