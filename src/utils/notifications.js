export function requestNotificationPermission() {
  if (!("Notification" in window)) {
    console.warn("Este navegador no soporta notificaciones.");
    return;
  }

  if (Notification.permission === "default") {
    Notification.requestPermission();
  }
}

export function showNotification(title, body) {
  if (!("Notification" in window)) return;

  if (Notification.permission === "granted") {
    new Notification(title, {
      body,
      icon: "assets/icons/icon-192.png",
    });
  }
}
