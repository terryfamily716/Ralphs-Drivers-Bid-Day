var gateTimer = null;
var gateAcknowledged = false;

function initGatePanel() {
  var tractorInput = document.getElementById("tractorNum");
  if (!tractorInput) return;
  tractorInput.addEventListener("input", function() {
    clearTimeout(gateTimer);
    gateTimer = setTimeout(lookupTractorHistory, 500);
  });
  tractorInput.addEventListener("blur", function() {
    clearTimeout(gateTimer);
    lookupTractorHistory();
  });
}

function lookupTractorHistory() {
  var tractor = document.getElementById("tractorNum").value.trim();
  var panel = document.getElementById("gatePanel");
  if (!tractor) {
    showPreviousDriverSignature(null);
    if (panel) panel.className = "gate-panel";
    gateAcknowledged = false;
    unlockChecklist(false);
    return;
  }
  db.ref("bid-day-dvirs").orderByChild("tractor").equalTo(tractor).once("value").then(function(snap) {
    var latest = null;
    if (snap.exists()) {
      snap.forEach(function(child) {
        var d = child.val();
        if (!latest || (d.timestamp || 0) > (latest.timestamp || 0)) {
          latest = d;
          latest.key = child.key;
        }
      });
    }
    showPreviousDriverSignature(latest);
    if (latest) {
      showGatePanel(latest, false);
    } else {
      showGatePanel(null, true);
    }
  }).catch(function(err) {
    console.error("Gate lookup failed:", err);
    showPreviousDriverSignature(null);
    showGatePanel(null, true);
  });
}

function showPreviousDriverSignature(latest) {
  var line = document.getElementById("prevDriverSigLine");
  if (!line) return;
  var name = latest && latest.driverName ? String(latest.driverName).trim() : "";
  line.textContent = "Previous Driver Signature";
  line.removeAttribute("data-prev-driver");
  if (name) {
    line.textContent = "Previous Driver Signature - " + name;
    line.setAttribute("data-prev-driver", name);
  }
}

function showGatePanel(data, noHistory) {
  var panel = document.getElementById("gatePanel");
  if (!panel) return;
  panel.className = "gate-panel show";
  var html = "";
  if (noHistory) {
    html = "<h3>No Previous DVIR Found</h3><p>No prior inspection on record for this tractor.</p><div class='no-history-warn'>Proceed with caution - no history available.</div><button class='proceed-btn' onclick='proceedAnyway()'>Proceed Anyway</button>";
    panel.classList.add("clean");
  } else {
    var dateStr = data.timestamp ? new Date(data.timestamp).toLocaleString() : "unknown";
    var statusStr = data.outOfService ? "OUT OF SERVICE" : "CLEAN";
    var defectStr = data.defects && data.defects.length > 0 ? data.defects.join(", ") : "None listed";
    html = "<h3>Previous DVIR - Tractor " + data.tractor + "</h3><div class='gate-meta'>Date: " + dateStr + " | Type: " + (data.inspectionType === "pre" ? "Pre-Trip" : "Post-Trip") + " | Driver: " + (data.driverName || "unknown") + "</div><div class='gate-meta'>Status: <strong>" + statusStr + "</strong> | Defects: " + defectStr + "</div><button class='btn-ack' onclick='acknowledgeGate()'>I Have Reviewed This Report - Continue</button>";
    panel.classList.remove("clean");
    if (data.outOfService) panel.style.borderColor = "#ef4444";
    else panel.style.borderColor = "#4ade80";
  }
  panel.innerHTML = html;
  gateAcknowledged = false;
  unlockChecklist(false);
}

function acknowledgeGate() {
  gateAcknowledged = true;
  unlockChecklist(true);
  var panel = document.getElementById("gatePanel");
  if (panel) panel.className = "gate-panel";
}

function proceedAnyway() {
  gateAcknowledged = true;
  unlockChecklist(true);
  var panel = document.getElementById("gatePanel");
  if (panel) panel.className = "gate-panel";
}

function unlockChecklist(unlocked) {
  var checklist = document.getElementById("checklist");
  if (!checklist) return;
  if (unlocked) checklist.classList.add("unlocked");
  else checklist.classList.remove("unlocked");
}

document.addEventListener("DOMContentLoaded", initGatePanel);