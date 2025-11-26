import { SplashPage } from "./pages/splash.js";
import { HomePage } from "./pages/home.js";
import { Header } from "./components/header.js";
import { initDB } from "./db/indexedDB.js";
import { requestNotificationPermission } from "./utils/notifications.js";


// Registro del SW
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}

// ROOT
const root = document.getElementById("app");

// 1. Mostrar Splash
root.appendChild(SplashPage());

// 2. Después de 1.8s, mostrar Home
setTimeout(() => {
  root.innerHTML = ""; // limpiar splash
  document.body.prepend(Header()); // agregar header fijo
  root.appendChild(HomePage());
  requestNotificationPermission();
}, 1800);

initDB().catch(console.error);
