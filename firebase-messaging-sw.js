importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

var firebaseConfig = {
  apiKey: "AIzaSyDVSN_ZqKIkzlTbFgOkCrze8F6zIHuFho4",
  authDomain: "bid-day-chat.firebaseapp.com",
  databaseURL: "https://bid-day-chat-default-rtdb.firebaseio.com",
  projectId: "bid-day-chat",
  storageBucket: "bid-day-chat.firebasestorage.app",
  messagingSenderId: "484760625011",
  appId: "1:484760625011:web:5423a150cc158e8692af06"
 };

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

function notifyOpenPages(payload) {
  var kind = payload && payload.data && payload.data.type ? payload.data.type : "";
  if (kind && kind !== "chat" && kind !== "dm") return Promise.resolve();
  return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(clientList) {
    clientList.forEach(function(client) {
      client.postMessage({ type: kind === "dm" ? "dm-unread" : "chat-unread" });
    });
  });
}

messaging.onBackgroundMessage(function(payload) {
  var title = payload.notification ? payload.notification.title : "Teamsters Live";
  var options = {
    body: payload.notification ? payload.notification.body : "New alert",
    icon: "/favicon.png",
    badge: "/favicon.png",
    data: payload.data || {}
  };
  return self.registration.showNotification(title, options).then(function() {
    return notifyOpenPages(payload);
  });
});

self.addEventListener("notificationclick", function(event) {
  event.notification.close();
  var data = event.notification.data || {};
  var kind = data.type || "";
  event.waitUntil(notifyOpenPages({ data: { type: kind || "chat" } }));
});
