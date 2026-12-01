window.IMPULSA_API_CONFIG = {
  publicKey: "pk_56addd3b121a7c30977555dfb61e9a40",
  apiBaseUrl: "https://impulsagroup.com/api",
};

window.sisuImpulsaReady = new Promise((resolve, reject) => {
  let settled = false;
  const forms = () => document.querySelectorAll("form[data-impulsa-contact]");

  function fail(error) {
    if (settled) return;
    settled = true;
    window.clearTimeout(timeout);
    forms().forEach((form) => {
      const message = form.querySelector("[data-impulsa-contact-message]");
      if (message) {
        message.textContent = "No pudimos cargar el formulario. Recargá la página para intentar nuevamente.";
        message.dataset.status = "error";
      }
    });
    reject(error);
  }

  function ready(Impulsa) {
    if (!Impulsa) return;
    window.clearTimeout(timeout);
    if (Impulsa.contact) {
      document.dispatchEvent(new CustomEvent("impulsa:bind-contact-forms"));
    }
    forms().forEach((form) => {
      form.querySelector('button[type="submit"]').disabled = !Impulsa.contact;
      const message = form.querySelector("[data-impulsa-contact-message]");
      if (message) {
        message.textContent = Impulsa.contact ? "" : "El formulario no está disponible en este momento.";
        if (Impulsa.contact) {
          delete message.dataset.status;
        } else {
          message.dataset.status = "error";
        }
      }
    });
    if (!settled) {
      settled = true;
      resolve(Impulsa);
    }
  }

  const timeout = window.setTimeout(() => fail(new Error("Impulsa no está disponible.")), 30000);
  window.addEventListener("impulsa:ready", (event) => {
    ready(event.detail);
  });
  document.addEventListener("error", (event) => {
    if (event.target instanceof HTMLScriptElement && event.target.hasAttribute("data-impulsa-sdk")) {
      fail(new Error("No se pudo cargar impulsa.js."));
    }
  }, true);
  if (window.Impulsa?.contact) ready(window.Impulsa);
});

// Contact-only pages also handle a failed SDK load without an unhandled rejection.
window.sisuImpulsaReady.catch(() => {});

document.addEventListener("impulsa:contact:success", (event) => {
  if (event.target.matches('form[data-form-context="demo"]')) {
    window.setTimeout(() => closeDemoModal(), 450);
  }
});
