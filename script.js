// ===== CONFIGURACIÓN =====
const WHATSAPP = "50685915900";
const MENSAJE = "¡Hola! Confirmo mi asistencia al cumpleaños número 8 de Alanna. 🎀";
const UBICACION_WAZE = "https://ul.waze.com/ul?place=ChIJG0kR_0DjoI8RW5RY9tFH3lE&ll=9.88182070%2C-84.07531850&navigate=yes&utm_campaign=live_map&utm_source=waze_website&utm_medium=lm_share_location";
// =========================

const $ = id => document.getElementById(id);
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

// WhatsApp (con icono) y Waze
const icono = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 21l1.6-5A9 9 0 1 1 8 19.4z"/><path fill="currentColor" stroke="none" d="M8.5 7.500h2l1 2.500-1 1.200q1.300 2.500 3.500 3.500l1.200-1.200 2.300 1.200q0 2-2 2.300c-3.500.3-8-4.500-7-9.500z"/></svg>';
document.querySelectorAll(".whatsapp").forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAJE)}`;
  a.target = "_blank";
  a.rel = "noopener";
  a.insertAdjacentHTML("afterbegin", icono);
});
$("mapa").href = UBICACION_WAZE;

// Sobre
const portada = $("portada"), sobre = $("sobre"), main = $("invitacion");
document.body.classList.add("cerrado");
main.inert = true;

function destellos() {
  const r = sobre.getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const s = document.createElement("span");
    s.className = "chispa";
    s.textContent = i % 2 ? "✦" : "♡";
    s.style.left = r.left + r.width / 2 + "px";
    s.style.top = r.top + r.height / 2 + "px";
    document.body.append(s);
    const a = i / 14 * Math.PI * 2;
    s.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(${Math.cos(a) * 200}px,${Math.sin(a) * 200}px) rotate(120deg)` }],
      { duration: 1400, delay: 600, fill: "both" }).onfinish = () => s.remove();
  }
}

sobre.addEventListener("click", () => {
  sobre.classList.add("abierto");
  if (!sinMovimiento) destellos();
  setTimeout(() => {
    portada.classList.add("fuera");
    document.body.classList.remove("cerrado");
    main.inert = false;
    scrollTo(0, 0);
  }, sinMovimiento ? 0 : 2600);
}, { once: true });

// Cuenta regresiva (hora de Costa Rica, UTC-6)
const FIESTA = new Date("2027-01-17T12:30:00-06:00");
const FIN = new Date("2027-01-18T00:00:00-06:00");
function actualizar() {
  const ahora = new Date();
  if (ahora >= FIESTA) {
    $("contador").hidden = $("subcuenta").hidden = true;
    $("granDia").hidden = false;
    $("granDia").textContent = ahora < FIN ? "¡HOY ES EL GRAN DÍA!" : "¡Gracias por celebrar conmigo!";
    return;
  }
  const s = Math.floor((FIESTA - ahora) / 1000);
  const t = { dias: s / 86400, horas: s / 3600 % 24, minutos: s / 60 % 60, segundos: s % 60 };
  for (const id in t) $(id).textContent = String(Math.floor(t[id])).padStart(2, "0");
}
actualizar();
setInterval(actualizar, 1000);

// Aparición de secciones
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const obs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("visible")), { threshold: .1 });
  document.querySelectorAll("section").forEach(s => obs.observe(s));
}

// ===== Música =====
const musica = document.getElementById("musica");
const btnMusica = document.getElementById("btnMusica");
let pausadaPorUsuario = false;
let sonabaAlSalir = false;
musica.volume = 0.5;

// Si el navegador bloquea la reproducción, queda disponible el botón
const reproducir = () => musica.play().catch(() => {});

function actualizarBoton() {
  const suena = !musica.paused;
  btnMusica.setAttribute("aria-pressed", suena);
  btnMusica.setAttribute("aria-label", suena ? "Pausar música" : "Reproducir música");
}
musica.addEventListener("play", actualizarBoton);
musica.addEventListener("pause", actualizarBoton);

btnMusica.addEventListener("click", () => {
  pausadaPorUsuario = !musica.paused;
  pausadaPorUsuario ? musica.pause() : reproducir();
});

// Intento automático al entrar y, si fue bloqueado, al tocar el sobre
reproducir();
document.getElementById("sobre").addEventListener("click", () => {
  if (!pausadaPorUsuario) reproducir();
}, { once: true });

// Se pausa al salir de la página y continúa al volver
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    sonabaAlSalir = !musica.paused;
    musica.pause();
  } else if (sonabaAlSalir) {
    reproducir();
  }
});
