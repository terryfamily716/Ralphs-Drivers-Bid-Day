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

  var BAR_CSS = "#bidday-user-bar{position:sticky;top:0;z-index:9999;background:#0a0a0a;border-bottom:2px solid #333;padding:12px 16px;display:none;align-items:center;gap:12px;font-family:-apple-system,Helvetica,Arial,sans-serif;flex-wrap:wrap}"
    + "#bidday-user-bar .ub-name{font-size:20px;font-weight:800;color:#fff}"
    + "#bidday-user-bar .ub-dot{width:14px;height:14px;border-radius:50%;background:#4ade80;box-shadow:0 0 10px #4ade80;animation:ubpulse 1.6s infinite}"
    + "@keyframes ubpulse{0%,100%{opacity:1}50%{opacity:.35}}"
    + "#bidday-user-bar .ub-badge{font-size:14px;font-weight:700;padding:4px 10px;border-radius:6px;letter-spacing:.5px}"
    + "#bidday-user-bar .ub-member{background:#1a1a0a;border:1px solid #facc15;color:#facc15}"
    + "#bidday-user-bar .ub-role{background:#0d1a2e;border:1px solid #60a5fa;color:#60a5fa;text-transform:uppercase}"
    + "#bidday-user-bar .ub-id{font-size:15px;font-weight:700;color:#FFD700;font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:1px}"
    + "#bidday-user-bar .ub-offline{color:#888;font-size:14px;font-weight:600}";

  function injectCSS() {
    if (document.getElementById("bidday-user-bar-css")) return;
    var s = document.createElement("style");
    s.id = "bidday-user-bar-css";
    s.textContent = BAR_CSS;
    document.head.appendChild(s);
  }

  function makeBar() {
    if (document.getElementById("bidday-user-bar")) return document.getElementById("bidday-user-bar");
    var bar = document.createElement("div");
    bar.id = "bidday-user-bar";
    bar.innerHTML = '<span class="ub-dot"></span><span class="ub-name" id="ub-name"></span><span class="ub-badge ub-member" id="ub-member" style="display:none">Subscriber</span><span class="ub-badge ub-role" id="ub-role"></span><span class="ub-id" id="ub-id"></span><span class="ub-offline" id="ub-offline" style="display:none">Offline</span>';
    document.body.insertBefore(bar, document.body.firstChild);
    return bar;
  }

  function rand4() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  function ensureBadgeId(db, uid, profile, done) {
    if (profile.badgeId) { done(profile.badgeId); return; }
    var id = rand4();
    db.ref("profiles/" + uid + "/badgeId").set(id).then(function() {
      done(id);
    }).catch(function() { done(id); });
  }

  function isSubscriber(profile) {
    if (!profile) return false;
    var status = (profile.subscriptionStatus || "").toLowerCase();
    if (status === "active" || status === "trialing") return true;
    var badge = (profile.badgeStatus || "").toLowerCase();
    if (badge === "approved") return true;
    return false;
  }

  function render(profile, online) {
    var bar = makeBar();
    bar.style.display = "flex";
    document.getElementById("ub-name").textContent = ((profile.firstName || "") + " " + (profile.lastName || "")).trim() || "Name Not Set";
    var member = document.getElementById("ub-member");
    member.style.display = isSubscriber(profile) ? "inline-block" : "none";
    var role = document.getElementById("ub-role");
    role.textContent = profile.role || "driver";
    document.getElementById("ub-id").textContent = profile.badgeId ? ("#" + profile.badgeId) : "";
    document.getElementById("ub-offline").style.display = online ? "none" : "inline";
    document.querySelector("#bidday-user-bar .ub-dot").style.display = online ? "inline-block" : "none";
  }

  function init() {
    injectCSS();
    if (typeof firebase === "undefined") return;
    var app;
    try { app = firebase.app(); } catch (e) {
      try { app = firebase.initializeApp(FIREBASE_CONFIG); } catch (e2) { return; }
    }
    var auth = firebase.auth(app);
    var db = firebase.database(app);
    auth.onAuthStateChanged(function(user) {
      if (!user) return;
      var uid = user.uid;
      var pref = db.ref("profiles/" + uid);
      pref.once("value").then(function(snap) {
        var p = snap.val() || {};
        var fullName = ((p.firstName || "") + " " + (p.lastName || "")).trim();
        var path = (location.pathname || "").toLowerCase();
        var onProfileOrLogin = path.indexOf("profile.html") !== -1 || path.indexOf("login.html") !== -1;
        if (!fullName && !onProfileOrLogin) {
          location.href = "profile.html";
          return;
        }
        ensureBadgeId(db, uid, p, function(bid) {
          p.badgeId = bid;
          render(p, true);
          var presenceRef = db.ref("bid-day-chat/presence/" + uid);
          presenceRef.set({ name: fullName || "Name Not Set", joined: firebase.database.ServerValue.TIMESTAMP });
          presenceRef.onDisconnect().remove();
          pref.on("value", function(s2) {
            var np = s2.val() || p;
            render(np, true);
          });
        });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();