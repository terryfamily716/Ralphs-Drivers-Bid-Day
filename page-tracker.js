(function() {
  var firebaseConfig = {
    apiKey: "AIzaSyDVSN_ZqKIkzlTbFgOkCrze8F6zIHuFho4",
    authDomain: "bid-day-chat.firebaseapp.com",
    databaseURL: "https://bid-day-chat-default-rtdb.firebaseio.com",
    projectId: "bid-day-chat",
    storageBucket: "bid-day-chat.firebasestorage.app",
    messagingSenderId: "484760625011",
    appId: "1:484760625011:web:5423a150cc158e8692af06"
  };
  try { firebase.initializeApp(firebaseConfig); } catch(e) {}
  var auth = firebase.auth();
  var db = firebase.database();
  var startTime = Date.now();
  var uid = null;

  function flushOnlineTime() {
    if (!uid) return;
    var elapsed = Date.now() - startTime;
    if (elapsed < 5000) return;
    db.ref('analytics/onlineTime/' + uid).transaction(function(current) {
      return (current || 0) + elapsed;
    });
    startTime = Date.now();
  }

  auth.onAuthStateChanged(function(user) {
    if (!user) return;
    uid = user.uid;
    var page = location.pathname.split('/').pop() || 'index';
    if (!page || page === '') page = 'index';
    db.ref('analytics/pageViews/' + uid + '/' + page).transaction(function(current) {
      return (current || 0) + 1;
    });
    setInterval(flushOnlineTime, 30000);
  });

  window.addEventListener('beforeunload', flushOnlineTime);
  document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'hidden') flushOnlineTime();
  });
})();