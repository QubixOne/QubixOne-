self.addEventListener("install", function(e) {
  self.skipWaiting();
});

self.addEventListener("activate", function(e) {
  e.waitUntil(self.clients.claim());
});

// ಆ್ಯಪ್ ಕ್ಲೋಸ್ ಆಗಿದ್ದರೂ Done ಬಟನ್ ಇರುವ ಎಮರ್ಜೆನ್ಸಿ ನೋಟಿಫಿಕೇಶನ್ ತೋರಿಸುವುದು
self.addEventListener("push", function(event) {
  let data = {
    title: "🚨 QubixOne EMERGENCY SOS!",
    body: "Emergency Alert! Tap 'Done' to stop alarm or open to view Live Location.",
    url: "./"
  };
  try {
    if (event.data) data = Object.assign(data, event.data.json());
  } catch (e) {}

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "logo.png",
      badge: "logo.png",
      vibrate: new Array(900, 200, 900, 200, 900),
      requireInteraction: true,
      tag: "qubix-sos-alarm",
      renotify: true,
      actions: new Array(
        { action: "done", title: "✔ Done (Stop Alarm)" },
        { action: "open", title: "📍 Open Live Map" }
      ),
      data: { url: data.url }
    })
  );
});

// ನೋಟಿಫಿಕೇಶನ್ ಮೇಲಿನ 'Done' ಬಟನ್ ಒತ್ತಿದಾಗ ಸೈರನ್ ನಿಲ್ಲಿಸುವುದು & ಕ್ಲಿಕ್ ಮಾಡಿದಾಗ ಆ್ಯಪ್ ತೆರೆಯುವುದು
self.addEventListener("notificationclick", function(event) {
  event.notification.close();
  if (event.action === "done") {
    event.waitUntil(
      clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(list) {
        list.forEach(function(c) { c.postMessage({ type: "STOP_QUBIX_SIREN" }); });
      })
    );
    return;
  }
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(list) {
      for (let i = 0; i < list.length; i++) {
        if ("focus" in list[i]) return list[i].focus();
      }
      if (clients.openWindow) return clients.openWindow("./");
    })
  );
});
