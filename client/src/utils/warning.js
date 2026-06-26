export default function showWarning(message, duration = 3000) {
  let container = document.getElementById("warning-container");

  if (!container) {
    container = document.createElement("div");
    container.id = "warning-container";
    document.body.appendChild(container);
  }

  const warning = document.createElement("div");
  warning.className = "warning";
  warning.textContent = message;

  container.appendChild(warning);

  // animate in
  requestAnimationFrame(() => {
    warning.classList.add("show");
  });

  // auto remove
  setTimeout(() => {
    warning.classList.remove("show");
    setTimeout(() => warning.remove(), 1000);
  }, duration);
}
