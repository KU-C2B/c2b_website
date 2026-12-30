const contactTabs = document.querySelector(".contact-tabs");
const tabs = [...contactTabs.querySelectorAll("button")];
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
const verificationError = "送信前の確認を完了できませんでした。再読み込みするか、メールでご連絡ください。";

let turnstileConfig;

async function loadTurnstile(endpoint) {
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error("Contact forms unavailable");
  const { siteKey } = await response.json();

  const script = document.createElement("script");
  script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=c2bContactTurnstileLoaded";
  await new Promise((resolve, reject) => {
    window.c2bContactTurnstileLoaded = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  return siteKey;
}

function setupContactForm(form) {
  const kind = form.dataset.contactForm;
  const fields = form.querySelector("fieldset");
  const consent = form.elements.namedItem("privacyConsent");
  const submit = form.querySelector("button[type=submit]");
  const verification = form.querySelector(".contact-verification");
  const status = form.querySelector(".contact-status");

  let started = false;
  let widgetId;
  let token = "";
  let sending = false;

  function showStatus(message, isError = false) {
    status.dataset.error = String(isError);
    status.textContent = message;
  }

  function updateSubmit() {
    submit.disabled = sending || !token || !consent.checked;
  }

  consent.addEventListener("change", updateSubmit);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !token || !consent.checked) return;

    const fieldsByName = Object.fromEntries(new FormData(form));
    const body = JSON.stringify({ ...fieldsByName, kind, token });
    sending = true;
    fields.disabled = true;
    updateSubmit();
    showStatus("送信中です…");

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const result = await response.json();
      if (response.ok && result.ok === true) {
        form.reset();
        showStatus(kind === "join" ? "入会申請を送信しました。" : "お問い合わせを送信しました。");
      } else {
        showStatus(result.message || "送信できませんでした。しばらくしてからお試しください。", true);
      }
    } catch {
      showStatus("送信結果を確認できませんでした。時間を置くか、メールでご連絡ください。", true);
    } finally {
      sending = false;
      fields.disabled = false;
      token = "";
      updateSubmit();
      window.turnstile.reset(widgetId);
    }
  });

  return async function prepareWidget() {
    if (started) return;
    started = true;

    try {
      turnstileConfig ??= loadTurnstile(form.action);
      const siteKey = await turnstileConfig;
      const panel = form.closest("section");
      if (panel.hidden) {
        started = false;
        return;
      }
      widgetId = window.turnstile.render(verification, {
        sitekey: siteKey,
        action: "contact",
        size: verification.clientWidth < 300 ? "compact" : "flexible",
        language: "ja",
        "response-field": false,
        callback(value) {
          token = value;
          if (status.textContent === verificationError) showStatus("");
          updateSubmit();
        },
        "expired-callback"() {
          token = "";
          updateSubmit();
        },
        "error-callback"() {
          token = "";
          updateSubmit();
          if (!sending) showStatus(verificationError, true);
        },
      });
    } catch {
      showStatus("フォームを利用できません。メールでご連絡ください。", true);
    }
  };
}

const prepareWidgets = panels.map((panel) => setupContactForm(panel.querySelector(".contact-form")));

function activateTab(index, fromInteraction = false) {
  tabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === index;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[tabIndex].hidden = !selected;
  });
  if (fromInteraction) {
    tabs[index].focus();
    history.replaceState(history.state, "", "#" + panels[index].id);
  }
  prepareWidgets[index]();
}

function activateTabForHash() {
  const target = document.getElementById(location.hash.slice(1));
  const index = panels.findIndex((panel) => panel.contains(target));
  activateTab(index < 0 ? 0 : index);
}

contactTabs.setAttribute("role", "tablist");
contactTabs.setAttribute("aria-label", "連絡方法");
tabs.forEach((tab, index) => {
  tab.setAttribute("role", "tab");
  panels[index].setAttribute("role", "tabpanel");
  panels[index].setAttribute("aria-labelledby", tab.id);

  tab.addEventListener("click", () => activateTab(index, true));
  tab.addEventListener("keydown", (event) => {
    const keys = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    activateTab(keys[event.key], true);
  });
});
contactTabs.hidden = false;
window.addEventListener("hashchange", activateTabForHash);
activateTabForHash();
