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
  toggle.append(icon, "メニュー");
  nav.prepend(toggle);

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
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
