export default function showToast(message, duration = 2500) {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;

  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => toast.classList.add("show"));

  // Remove safely
  setTimeout(() => {
    toast.classList.remove("show");
    toast.classList.add("leave");

    setTimeout(() => toast.remove(), 200);
  }, duration);
}
