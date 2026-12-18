var fcmClient = (function() {
  var messaging = null;
  var vapidKey = "BEvaQu-R9OCn0qUOq7geCC7w56lTTKp1n76A4uX10FJQRSQLwD8uvRTZN7EBoV6Da5tnkeOhfhT5-N-4DDq6TUo";
  var STORAGE_KEY = "bidday_notifications";

  function isOn() {
    var v = localStorage.getItem(STORAGE_KEY);
    return v === null ? true : v === "on";
  }

  function setOn(on) {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  }

  function injectToggle() {
    var banner = document.getElementById("countdown-banner");
    if (!banner || document.getElementById("notify-toggle")) return;
    var btn = document.createElement("button");
    btn.id = "notify-toggle";
    btn.type = "button";
    btn.style.cssText = "display:block;width:100%;max-width:640px;margin:0 auto 16px;padding:10px 16px;border-radius:8px;border:2px solid #4ade80;background:#0d0d0d;color:#4ade80;font-size:14px;font-weight:700;cursor:pointer;";
    function paint() {
      var on = isOn();
      btn.textContent = on ? "Notifications: ON" : "Notifications: OFF";
      btn.style.borderColor = on ? "#4ade80" : "#ef4444";
      btn.style.color = on ? "#4ade80" : "#ef4444";
    }
    btn.addEventListener("click", function() {
      var on = !isOn();
      setOn(on);
      paint();
      if (on) {
        initMessaging();
      }
    });
    banner.parentNode.insertBefore(btn, banner);
    paint();
  }

  function initMessaging() {
    if (!isOn()) return;
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      console.log("Push not supported");
      return;
    }
    navigator.serviceWorker.register("firebase-messaging-sw.js")
      .then(function(reg) {
        messaging = firebase.messaging();
        messaging.onMessage(function(payload) {
          window.dispatchEvent(new CustomEvent("teamsters-push", { detail: payload || {} }));
        });
        return Notification.requestPermission();
      })
      .then(function(permission) {
        if (permission === "granted") {
          return messaging.getToken({ vapidKey: vapidKey });
        }
        return null;
      })
      .then(function(token) {
        if (token && firebase.auth().currentUser) {
          var uid = firebase.auth().currentUser.uid;
          firebase.database().ref("profiles/" + uid).update({ fcmToken: token });
        }
      })
      .catch(function(err) {
        console.error("FCM setup error", err);
      });
  }

  function init() {
    if (isOn()) {
      initMessaging();
    }
  }

  return { init: init };
})();

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", fcmClient.init);
} else {
  fcmClient.init();
}