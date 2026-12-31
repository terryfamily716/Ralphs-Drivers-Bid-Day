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

  function formatTime(t) {
    var dt = t ? new Date(t) : new Date();
    return (dt.getMonth()+1) + "/" + dt.getDate() + "/" + dt.getFullYear() + " " + (dt.getHours()%12||12) + ":" + (dt.getMinutes()<10?"0":"") + dt.getMinutes() + " " + (dt.getHours()>=12?"PM":"AM");
  }

  function buildReplyInput(postId, card) {
    var replyWrap = document.createElement("div");
    replyWrap.className = "reply-wrap";
    var replyInput = document.createElement("textarea");
    replyInput.className = "reply-input";
    replyInput.rows = 2;
    replyInput.placeholder = "Write a reply...";
    var replyBtn = document.createElement("button");
    replyBtn.className = "reply-btn";
    replyBtn.textContent = "Post Reply";
    replyBtn.addEventListener("click", function() {
      var text = replyInput.value.trim();
      if (!text) { alert("Write something for your reply."); return; }
      var user = auth.currentUser;
      if (!user) {
        alert("Please sign in first on the login page.");
        location.href = "login.html";
        return;
      }
      postsRef.child(postId).child("replies").push({ name: myName, text: text, time: firebase.database.ServerValue.TIMESTAMP });
      replyInput.value = "";
      replyWrap.style.display = "none";
    });
    replyWrap.appendChild(replyInput);
    replyWrap.appendChild(replyBtn);
    card.appendChild(replyWrap);
    return replyWrap;
  }

  function renderReply(reply, repliesList) {
    var r = document.createElement("div");
    r.className = "reply";
    var who = document.createElement("div");
    who.className = "reply-who";
    who.textContent = reply.name || "Anonymous";
    var body = document.createElement("div");
    body.className = "reply-text";
    body.textContent = reply.text || "";
    var time = document.createElement("div");
    time.className = "reply-time";
    time.textContent = formatTime(reply.time);
    r.appendChild(who);
    r.appendChild(body);
    r.appendChild(time);
    repliesList.appendChild(r);
  }

  var list = document.getElementById("postsList");
  if (list && postsRef) {
    postsRef.limitToLast(50).on("child_added", function(snap) {
      var empty = list.querySelector(".empty");
      if (empty) empty.remove();
      var postId = snap.key;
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
      time.textContent = formatTime(c.time);
      var replyToggle = document.createElement("button");
      replyToggle.className = "reply-toggle";
      replyToggle.textContent = "Reply";
      var repliesList = document.createElement("div");
      repliesList.className = "replies-list";
      var replyWrap = null;
      replyToggle.addEventListener("click", function() {
        if (!replyWrap) {
          replyWrap = buildReplyInput(postId, card);
        }
        replyWrap.style.display = replyWrap.style.display === "none" ? "block" : "none";
      });
      card.appendChild(who);
      card.appendChild(body);
      card.appendChild(time);
      card.appendChild(replyToggle);
      card.appendChild(repliesList);
      list.insertBefore(card, list.firstChild);
      var repliesRef = postsRef.child(postId).child("replies");
      repliesRef.limitToLast(20).on("child_added", function(rSnap) {
        renderReply(rSnap.val(), repliesList);
      });
    });
    // Mark board as read when viewing
    setTimeout(function() {
      localStorage.setItem("teamsters_board_lastread", String(Date.now()));
    }, 500);
  }
})();