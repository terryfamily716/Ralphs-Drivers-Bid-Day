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

  auth.onAuthStateChanged(function(user) {
    if (!user) return;
    var page = location.pathname.split('/').pop() || 'index';
    if (!page || page === '') page = 'index';
    var ref = db.ref('analytics/pageViews/' + user.uid + '/' + page);
    ref.transaction(function(current) {
      return (current || 0) + 1;
    });
  });
})();