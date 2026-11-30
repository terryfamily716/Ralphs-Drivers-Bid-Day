// Bid Day Live auth gate
// Requires login. Admin (terryfamily716@gmail.com) has full access.
// Others need a profile; subscription check will be added when Stripe extension is ready.

(function() {
  var firebaseConfig = {
    apiKey: "AIzaSyDVSN_ZqKIkzlTbFgOkCrze8F6zIHuFho4",
    authDomain: "bid-day-chat.firebaseapp.com",
    databaseURL: "https://bid-day-chat-default-rtdb.firebaseio.com",
    projectId: "bid-day-chat",
    storageBucket: "bid-day-chat.firebasestorage.app",
    messagingSenderId: "484760625011",
    appId: "1:484760625011:web:5423a150cc158e8692af06",
    measurementId: "G-ZQZ2EJTKEX"
  };
  var ADMIN_EMAIL = "terryfamily716@gmail.com";

  function loadScript(src, cb) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = cb;
    s.onerror = function() { console.warn("Failed to load", src); };
    document.head.appendChild(s);
  }

  function startGate() {
    try {
      if (!firebase.apps || !firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }
    } catch (e) {}

    var auth = firebase.auth();
    var db = firebase.database();

    auth.onAuthStateChanged(function(user) {
      if (!user) {
        var here = encodeURIComponent(location.pathname + location.search);
        location.replace("login.html?next=" + here);
        return;
      }
      if (user.email === ADMIN_EMAIL) {
        // Admin full access — no further checks
        return;
      }
      // Non-admin: check for profile
      db.ref("profiles/" + user.uid).once("value").then(function(snap) {
        if (!snap.exists()) {
          location.replace("profile.html");
          return;
        }
        var profile = snap.val();
        // For now allow if profile exists. Later add: if (!profile.subscriptionActive && !isInTrial) redirect to subscription
        // if (profile.badgeStatus !== "approved") { show pending message or redirect }
      }).catch(function() {
        // If DB fails, allow through for now so site doesn't break
      });
    });
  }

  if (typeof firebase === "undefined" || !firebase.auth || !firebase.database) {
    loadScript("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js", function() {
      loadScript("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js", function() {
        loadScript("https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js", startGate);
      });
    });
  } else {
    startGate();
  }
})();