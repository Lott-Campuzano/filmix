// Controles de la demo de <fx-ascii-marquee> (archivo local: la CSP bloquea scripts inline).
var marquee = document.getElementById("demo");
var toggle = document.getElementById("toggle");

toggle.addEventListener("click", function () {
  marquee.toggle();
  toggle.textContent = marquee.hasAttribute("paused") ? "Reanudar" : "Pausar";
});

document.getElementById("slow").addEventListener("click", function () {
  marquee.speed = Math.min(60, marquee.speed + 6);
});

document.getElementById("fast").addEventListener("click", function () {
  marquee.speed = Math.max(6, marquee.speed - 6);
});
