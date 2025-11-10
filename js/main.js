/*
 Sequence supports items of type:
  - { type: "ok", id: "modalOk", message: "Some text" }
  - { type: "password", id: "modal1", password: "letmein1" }
 Change SEQUENCE to modify flow.
*/

const SEQUENCE = [
  { type: "ok", id: "modalOk", message: "Welcome — click OK to start the sequence." },
  { type: "password", id: "modal1", password: "letmein1" },
  { type: "password", id: "modal2", password: "letmein2" },
  // an example OK step between password modals
  { type: "ok", id: "modalOk", message: "One more step — click OK to continue." },
  { type: "password", id: "modal3", password: "finalpass" },
  { type: "ok", id: "modalOk", message: "All done. Thank you!" }
];

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("start").addEventListener("click", () => startSequence(0));
  // auto-start for preview
  startSequence(0);
});

let openCount = 0;

function startSequence(startIndex = 0) {
  showByIndex(startIndex);
}

function showByIndex(index) {
  if (index >= SEQUENCE.length) {
    // finished
    setTimeout(() => alert("Sequence completed."), 10);
    return;
  }
  const cfg = SEQUENCE[index];
  if (cfg.type === "ok") {
    showOkStep(cfg, () => showByIndex(index + 1));
  } else if (cfg.type === "password") {
    showPasswordStep(cfg, () => showByIndex(index + 1));
  } else {
    // unknown type -> skip
    showByIndex(index + 1);
  }
}

/* OK-only modal handler */
function showOkStep(cfg, next) {
  const modal = document.getElementById(cfg.id);
  if (!modal) { next(); return; }

  const title = modal.querySelector("#okTitle") || modal.querySelector("h2");
  const okBtn = modal.querySelector("#okOnlyBtn");

  title.textContent = cfg.message || "OK";
  modal.classList.add("visible");
  modal.setAttribute("aria-hidden", "false");
  openCount++;

  function blockEsc(e) { if (e.key === "Escape") e.preventDefault(); }
  document.addEventListener("keydown", blockEsc, { capture: true });

  function overlayHandler(ev) {
    if (ev.target === modal) ev.stopPropagation();
  }
  modal.addEventListener("click", overlayHandler);

  function cleanup() {
    modal.classList.remove("visible");
    modal.setAttribute("aria-hidden", "true");
    document.removeEventListener("keydown", blockEsc, { capture: true });
    modal.removeEventListener("click", overlayHandler);
    okBtn.removeEventListener("click", onOk);
    openCount = Math.max(0, openCount - 1);
  }

  function onOk() {
    cleanup();
    next();
  }

  okBtn.addEventListener("click", onOk);
}

/* Password modal handler (loops until correct password) */
function showPasswordStep(cfg, next) {
  const modal = document.getElementById(cfg.id);
  if (!modal) { next(); return; }

  const form = modal.querySelector(".pwdForm");
  const input = form.querySelector(".pwd");
  const msg = form.querySelector(".msg");
  const yesBtn = form.querySelector(".yesBtn");
  const noBtn = form.querySelector(".noBtn");

  modal.classList.add("visible");
  modal.setAttribute("aria-hidden", "false");
  openCount++;
  input.value = "";
  msg.textContent = "";
  input.focus();

  function blockEsc(e) {
    if (e.key === "Escape" && openCount > 0) e.preventDefault();
  }
  document.addEventListener("keydown", blockEsc, { capture: true });

  function overlayHandler(ev) {
    if (ev.target === modal) {
      ev.stopPropagation();
      input.focus();
    }
  }
  modal.addEventListener("click", overlayHandler);

  function cleanupAndContinue() {
    modal.classList.remove("visible", "shake");
    modal.setAttribute("aria-hidden", "true");
    openCount = Math.max(0, openCount - 1);
    document.removeEventListener("keydown", blockEsc, { capture: true });
    modal.removeEventListener("click", overlayHandler);
    yesBtn.removeEventListener("click", onYes);
    noBtn.removeEventListener("click", onNo);
    form.onsubmit = null;
    next();
  }

  form.onsubmit = (ev) => {
    ev.preventDefault();
    const val = input.value || "";
    if (val === cfg.password) {
      cleanupAndContinue();
    } else {
      msg.textContent = "Wrong password. Try again.";
      animateShake(modal);
      input.value = "";
      input.focus();
    }
  };

  function onYes() {
    msg.textContent = "You chose: Yes. Password required to exit.";
    animateShake(modal);
    input.focus();
  }
  function onNo() {
    msg.textContent = "You chose: No. Password required to exit.";
    animateShake(modal);
    input.focus();
  }
  yesBtn.addEventListener("click", onYes);
  noBtn.addEventListener("click", onNo);
}

function animateShake(el) {
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}