// Bid Day Live subscription gate
// Protects pages so only logged-in users with active or trialing subscription can access.
// Admins bypass the subscription check and get full access.
// Landing page (index.html), login.html, and profile.html stay open.

(function() {
  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyDVSN_ZqKIkzlTbFgOkCrze8F6zIHuFho4",
    authDomain: "bid-day-chat.firebaseapp.com",
    databaseURL: "https://bid-day-chat-default-rtdb.firebaseio.com",
    projectId: "bid-day-chat",
    storageBucket: "bid-day-chat.firebasestorage.app",
    messagingSenderId: "484760625011",
    appId: "1:484760625011:web:5423a150cc158e8692af06"
  };

  function showGate(message, showTrialLink) {
    document.body.innerHTML = "";
    document.body.style.background = "#1a1a1a";
    document.body.style.color = "#fff";
    document.body.style.fontFamily = "-apple-system, Helvetica, Arial, sans-serif";
    document.body.style.display = "flex";
    document.body.style.alignItems = "center";
    document.body.style.justifyContent = "center";
    document.body.style.minHeight = "100vh";
    document.body.style.padding = "24px";
    document.body.style.textAlign = "center";
    var html = "<div style='max-width:480px;background:#0d0d0d;border:3px solid #facc15;border-radius:12px;padding:32px;'>";
    html += "<h2 style='color:#facc15;font-size:28px;margin-bottom:16px;'>Access for Subscribers Only</h2>";
    html += "<p style='font-size:18px;line-height:1.6;margin-bottom:24px;'>" + message + "</p>";
    if (showTrialLink) {
      html += "<a href='https://buy.stripe.com/4gMaEQbcWblIall5Id63K08' target='_blank' style='display:block;background:#166534;border:3px solid #4ade80;color:#4ade80;padding:16px;border-radius:10px;font-weight:700;font-size:18px;text-decoration:none;margin-bottom:16px;'>Start 7-Day Free Trial</a>";
    }
    html += "<a href='index.html' style='color:#60a5fa;font-size:16px;text-decoration:underline;'>Back to Landing Page</a>";
    html += "</div>";
    document.body.innerHTML = html;
  }

  function initGate() {
    if (typeof firebase === "undefined") {
      var s = document.createElement("script");
      s.src = "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js";
      s.onload = function() {
        var s2 = document.createElement("script");
        s2.src = "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js";
        s2.onload = function() {
          var s3 = document.createElement("script");
          s3.src = "https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js";
          s3.onload = checkAccess;
          document.head.appendChild(s3);
        };
        document.head.appendChild(s2);
      };
      document.head.appendChild(s);
      return;
    }
    checkAccess();
  }

  function checkAccess() {
    var app;
    try { app = firebase.app(); } catch (e) {
      try { app = firebase.initializeApp(FIREBASE_CONFIG); } catch (e2) { showGate("Could not connect. Please try again.", false); return; }
    }
    var auth = firebase.auth(app);
    var db = firebase.database(app);

    auth.onAuthStateChanged(function(user) {
      if (!user) {
        showGate("Please log in and subscribe to access this page.", true);
        return;
      }
      db.ref("profiles/" + user.uid).once("value").then(function(snap) {
        var p = snap.val() || {};
        var role = (p.role || "").toLowerCase();
        var status = p.subscriptionStatus || "";
        // Admin bypasses subscription check entirely
        if (role === "admin") {
          return;
        }
        if (status === "active" || status === "trialing") {
          // Access granted. Do nothing.
          return;
        }
        showGate("This page is available to subscribers and 7-day trial users only.", true);
      }).catch(function() {
        showGate("Could not verify subscription. Please try again.", true);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGate);
  } else {
    initGate();
  }
})();