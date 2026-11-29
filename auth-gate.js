// Bid Day Live auth gate
// Include this script on any page that should require a logged-in driver.
// For now it only checks login. Subscription status check will be added once the Stripe extension is installed.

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
    } catch (e) {
      console.warn("Firebase init in gate", e);
    }

    var auth = firebase.auth();
    auth.onAuthStateChanged(function(user) {
      if (!user) {
        // Not logged in — send to login page
        var here = encodeURIComponent(location.pathname + location.search);
        location.replace("login.html?next=" + here);
      }
      // Logged in — page can continue.
      // Later: check Firestore customers/{uid}/subscriptions for active status
      // and redirect if no active subscription.
    });
  }

  if (typeof firebase === "undefined" || !firebase.auth) {
    loadScript("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js", function() {
      loadScript("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js", startGate);
    });
  } else {
    startGate();
  }
})();