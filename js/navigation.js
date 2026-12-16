document.querySelectorAll(".main-navigation").forEach((nav, index) => {
  const links = nav.querySelector(":scope > ul");
  if (!links) return;

  const toggle = document.createElement("button");
  const icon = document.createElement("span");
  links.id ||= "main-navigation-links-" + (index + 1);
  icon.className = "nav-toggle-icon";
  icon.setAttribute("aria-hidden", "true");
  toggle.type = "button";
  toggle.className = "nav-toggle";
  toggle.setAttribute("aria-controls", links.id);
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "メニュー");
  toggle.append(icon);
  links.before(toggle);

  const updateNavHeight = () => {
    const height = Math.ceil(nav.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--nav-height", height + "px");
  };
  updateNavHeight();
  new ResizeObserver(updateNavHeight).observe(nav, { box: "border-box" });

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
  });

  document.addEventListener("click", (event) => {
    if (toggle.getAttribute("aria-expanded") !== "true" || nav.contains(event.target)) return;

    const returnFocus = links.contains(document.activeElement);
    toggle.setAttribute("aria-expanded", "false");
    if (returnFocus) toggle.focus();
  });

  nav.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || toggle.getAttribute("aria-expanded") !== "true" || !toggle.offsetWidth) {
      return;
    }

    event.preventDefault();
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  });
});
