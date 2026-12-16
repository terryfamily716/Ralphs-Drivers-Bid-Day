/**
 * Analytics Tracker - logs page views and online time to Firebase RTDB
 * Paths: analytics/pageViews/{uid}/{page}, analytics/onlineTime/{uid}
 * Version 12.16.26 V0.01
 */
(function() {
  var db = firebase.database();
  var auth = firebase.auth();
  var pageName = location.hostname === "terryfamily716.github.io"
    ? (location.pathname.split("/").pop() || "index").replace(".html", "")
    : (location.hostname + location.pathname).replace(/[^a-zA-Z0-9_-]/g, "_");
  var startTime = Date.now();
  var heartbeat = null;

  function logPageView(uid) {
    var ref = db.ref("analytics/pageViews/" + uid + "/" + pageName);
    ref.transaction(function(current) {
      return (current || 0) + 1;
    });
  }

  function startOnlineTracking(uid) {
    var onlineRef = db.ref("analytics/onlineTime/" + uid);
    // bump on join
    onlineRef.transaction(function(current) {
      return (current || 0) + 0;
    });
    heartbeat = setInterval(function() {
      var elapsed = Date.now() - startTime;
      onlineRef.transaction(function(current) {
        return (current || 0) + elapsed;
      });
      startTime = Date.now();
    }, 30000);
    // flush on leave
    window.addEventListener("beforeunload", function() {
      var elapsed = Date.now() - startTime;
      if (elapsed > 1000) {
        onlineRef.transaction(function(current) {
          return (current || 0) + elapsed;
        });
      }
      clearInterval(heartbeat);
    });
  }

  auth.onAuthStateChanged(function(user) {
    if (!user) return;
    logPageView(user.uid);
    startOnlineTracking(user.uid);
  });
})();