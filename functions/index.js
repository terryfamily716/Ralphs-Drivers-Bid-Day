const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

const db = admin.database();
const messaging = admin.messaging();

async function getAllTokens() {
  const snap = await db.ref("profiles").once("value");
  const tokens = [];
  snap.forEach(function(child) {
    const t = child.val() && child.val().fcmToken;
    if (t) tokens.push(t);
  });
  return tokens;
}

async function sendToAll(title, body, data) {
  const tokens = await getAllTokens();
  if (!tokens.length) return;
  const chunks = [];
  for (let i = 0; i < tokens.length; i += 500) {
    chunks.push(tokens.slice(i, i + 500));
  }
  for (const chunk of chunks) {
    await messaging.sendEachForMulticast({
      tokens: chunk,
      notification: { title: title, body: body },
      data: data || {},
      webpush: { fcmOptions: { link: data && data.path ? data.path : "/" } }
    });
  }
}

exports.onNewChatMessage = functions.database
  .ref("bid-day-chat/messages/{msgId}")
  .onCreate(async function(snap) {
    const msg = snap.val();
    if (!msg || !msg.name) return null;
    return sendToAll(
      "New Chat Message",
      msg.name + ": " + (msg.text ? msg.text.slice(0, 80) : "New message"),
      { type: "chat", path: "/chat.html" }
    );
  });

exports.onNewTeamsterPost = functions.database
  .ref("bid-day-teamster-board/posts/{postId}")
  .onCreate(async function(snap) {
    const post = snap.val();
    if (!post) return null;
    return sendToAll(
      "New Teamster Board Post",
      (post.name || "Driver") + ": " + (post.text ? post.text.slice(0, 60) : "New post"),
      { type: "teamster", path: "/teamster-board.html" }
    );
  });

exports.onNewDM = functions.database
  .ref("bid-day-chat/dms/{pairKey}/{msgId}")
  .onCreate(async function(snap, context) {
    const msg = snap.val();
    if (!msg) return null;
    const pairKey = context.params.pairKey;
    const uids = pairKey.split("_");
    if (uids.length !== 2) return null;
    const profilesSnap = await db.ref("profiles").once("value");
    let recipientUid = null;
    profilesSnap.forEach(function(child) {
      const p = child.val() || {};
      const full = ((p.firstName || "") + " " + (p.lastName || "")).trim();
      if (full === msg.name && uids.indexOf(child.key) !== -1) {
        recipientUid = uids[0] === child.key ? uids[1] : uids[0];
      }
    });
    if (!recipientUid) return null;
    const tokenSnap = await db.ref("profiles/" + recipientUid + "/fcmToken").once("value");
    const token = tokenSnap.val();
    if (!token) return null;
    return messaging.send({
      token: token,
      notification: {
        title: "New Direct Message",
        body: (msg.name || "Someone") + ": " + (msg.text ? msg.text.slice(0, 80) : "New message")
      },
      data: { type: "dm", path: "/chat.html?dm=" + pairKey },
      webpush: { fcmOptions: { link: "/chat.html?dm=" + pairKey } }
    });
  });
//test
