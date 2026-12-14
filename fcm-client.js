var fcmClient = (function() {
  var messaging = null;
  var vapidKey = "BEvaQu-R9OCn0qUOq7geCC7w56lTTKp1n76A4uX10FJQRSQLwD8uvRTZN7EBoV6Da5tnkeOhfhT5-N-4DDq6TUo";

  function init() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      console.log("Push not supported");
      return;
    }
    navigator.serviceWorker.register("firebase-messaging-sw.js")
      .then(function(reg) {
        messaging = firebase.messaging();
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

  return { init: init };
})();

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", fcmClient.init);
} else {
  fcmClient.init();
}
