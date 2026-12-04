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
  try { firebase.initializeApp(firebaseConfig); } catch (e) { console.error("Firebase init failed", e); }
  var auth = firebase.auth();
  var db = firebase.database();
  var postsRef = db.ref("bid-day-teamster-board/posts");
  var myName = "Anonymous";
  var myUid = "";

  auth.onAuthStateChanged(function(user) {
    if (user) {
      myUid = user.uid;
      db.ref("profiles/" + user.uid).once("value").then(function(snap) {
        var p = snap.val() || {};
        myName = ((p.firstName || "") + " " + (p.lastName || "")).trim() || "Anonymous";
      });
    }
  });

  var postBtn = document.getElementById("postBtn");
  var postInput = document.getElementById("postInput");
  if (postBtn) {
    postBtn.addEventListener("click", function() {
      var text = postInput.value.trim();
      if (!text) { alert("Write something to share with the team."); return; }
      var user = auth.currentUser;
      if (!user) {
        alert("Please sign in first on the login page.");
        location.href = "login.html";
        return;
      }
      postsRef.push({ name: myName, text: text, time: firebase.database.ServerValue.TIMESTAMP });
      postInput.value = "";
    });
  }

  var list = document.getElementById("postsList");
  if (list && postsRef) {
    postsRef.limitToLast(50).on("child_added", function(snap) {
      var empty = list.querySelector(".empty");
      if (empty) empty.remove();
      var c = snap.val();
      var card = document.createElement("div");
      card.className = "post-card";
      var who = document.createElement("div");
      who.className = "who";
      who.textContent = c.name || "Anonymous";
      var body = document.createElement("div");
      body.className = "text";
      body.textContent = c.text || "";
      var time = document.createElement("div");
      time.className = "time";
      var dt = c.time ? new Date(c.time) : new Date();
      time.textContent = (dt.getMonth()+1) + "/" + dt.getDate() + "/" + dt.getFullYear() + " " + (dt.getHours()%12||12) + ":" + (dt.getMinutes()<10?"0":"") + dt.getMinutes() + " " + (dt.getHours()>=12?"PM":"AM");
      card.appendChild(who);
      card.appendChild(body);
      card.appendChild(time);
      list.insertBefore(card, list.firstChild);
    });
  }
})();