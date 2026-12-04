(function() {
  var INJURY_DATE = new Date(2026, 9, 12); // October 12, 2026
  var MS_PER_DAY = 86400000;

  function daysInjuryFree() {
    var now = new Date();
    var diff = now.getTime() - INJURY_DATE.getTime();
    return Math.floor(diff / MS_PER_DAY);
  }

  function updateTicker() {
    var d = daysInjuryFree();
    var t1 = document.getElementById("tickerText");
    var t2 = document.getElementById("tickerText2");
    var txt = d + " DAYS INJURY FREE";
    if (t1) t1.textContent = txt;
    if (t2) t2.textContent = txt;
  }

  function updateBar() {
    var d = daysInjuryFree();
    var fill = document.getElementById("barFill");
    var pct = Math.min(d, 100);
    if (fill) fill.style.width = pct + "%";
    [25, 50, 75, 100].forEach(function(m) {
      var el = document.getElementById("m" + m);
      if (el) {
        if (d >= m) el.classList.add("hit");
        else el.classList.remove("hit");
      }
    });
  }

  updateTicker();
  updateBar();
  setInterval(function() { updateTicker(); updateBar(); }, 60000);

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
  var concernsRef = db.ref("bid-day-safety/concerns");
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

  var concernBtn = document.getElementById("concernBtn");
  var concernInput = document.getElementById("concernInput");
  if (concernBtn) {
    concernBtn.addEventListener("click", function() {
      var text = concernInput.value.trim();
      if (!text) { alert("Please describe the safety concern."); return; }
      var user = auth.currentUser;
      if (!user) {
        alert("Please sign in first on the login page.");
        location.href = "login.html";
        return;
      }
      concernsRef.push({ name: myName, text: text, time: firebase.database.ServerValue.TIMESTAMP });
      concernInput.value = "";
    });
  }

  var list = document.getElementById("concernsList");
  if (list && concernsRef) {
    concernsRef.limitToLast(50).on("child_added", function(snap) {
      var c = snap.val();
      var card = document.createElement("div");
      card.className = "concern-card";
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