// ==========================================
// GLOBAL STATE & SYSTEM VARIABLES
// ==========================================
let activity = 0;
let graphData = new Array(40).fill(0);
let isScanning = false;
let map = null;
let marker = null;
let streamRef = null;

// --- EXPANDED SPIRIT DICTIONARY ---
const words = {
    names: [
        "MARY", "JOHN", "DAVE", "LUCY", "ANNA", "THOMAS", "ALICE", "SAMUEL", 
        "EMMA", "HENRY", "ELIZABETH", "EDWARD", "CLARA", "WILLIAM", "REBECCA",
        "ARTHUR", "BEATRICE", "CHARLES", "GRACE", "JOSEPH", "MARGARET", "PETER"
    ],
    actions: [
        "WATCHING", "FOLLOWING", "RUNNING", "LEAVING", "HIDING", "WAITING", 
        "BLEEDING", "CRYING", "BURNING", "WHISPERING", "CHOKING", "STALKING", 
        "BREATHING", "CORRUPTING", "DIED", "SCRATCHING", "DRAGGING", "SUFFERING"
    ],
    places: [
        "HOUSE", "WINDOW", "ROOM", "ROAD", "BASEMENT", "ATTIC", "CLOSET", 
        "MIRROR", "WALLS", "GRAVE", "CEILING", "CORRIDOR", "UNDERNEATH", "BEHIND YOU",
        "THE SHADOWS", "THE CORNER", "YOUR BED", "THE DOORWAY"
    ],
    omens: [
        "IT IS TOO LATE", "THEY ARE IN THE ROOM", "LET ME OUT", "NO ESCAPE", 
        "YOU CHOSE WRONG", "HE IS COMING", "SHE IS WEEPING", "LOOK BEHIND YOU", 
        "I CAN HEAR YOUR HEARTBEAT", "DO NOT LOOK UP", "THE LIGHTS WON'T SAVE YOU",
        "I SEE YOU", "LEAVE THIS PLACE", "WE ARE LISTENING", "TURN AROUND"
    ],
    singleWords: [
        "COLD", "DARK", "PAIN", "DEATH", "SCARED", "ANGRY", "LOST", "HELP", 
        "SINS", "DONE", "RUN", "NOW", "KILL", "BLOOD", "VOID", "HERE", "MINE"
    ]
};

// ==========================================
// SYSTEM INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initMap();
    
    // Core Button Bindings
    document.getElementById("btnScan").addEventListener("click", toggleScan);
    document.getElementById("btnCapture").addEventListener("click", capturePhoto);
    document.getElementById("btnSummon").addEventListener("click", () => generateSpiritMessage(false));
});

// ==========================================
// NAVIGATION & PAGE ROUTING ENGINE
// ==========================================
function initTabs() {
    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const targetId = e.target.getAttribute("data-target");
            
            // Toggle active styling on tabs
            document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            
            // Toggle active visibility on pages
            document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
            const activePage = document.getElementById(targetId);
            activePage.classList.add("active");
            
            // Context Management: Leaflet Render Fix
            if (targetId === "mapPage" && map) {
                setTimeout(() => map.invalidateSize(), 50);
            }
            
            // Context Management: Camera Stream Resource Control
            if (targetId === "cameraPage") {
                startCamera();
            } else {
                stopCamera();
            }
        });
    });
}

// ==========================================
// RADAR & ENVIRONMENTAL SCANNER SUBSYSTEM
// ==========================================
function toggleScan() {
    const btn = document.getElementById("btnScan");
    
    if (isScanning) {
        isScanning = false;
        btn.innerText = "START SCAN";
        btn.classList.remove("running");
        window.removeEventListener("deviceorientation", handleOrientation);
        window.removeEventListener("devicemotion", handleMotion);
        logEvent("Scan paused");
        return;
    }

    isScanning = true;
    btn.innerText = "SCANNING...";
    btn.classList.add("running");
    logEvent("Scan initialized");

    // Live geolocation tracking updates
    navigator.geolocation.getCurrentPosition(pos => {
        document.getElementById("location").innerText = 
            `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        if (marker) {
            marker.setLatLng([pos.coords.latitude, pos.coords.longitude]);
        }
    }, err => console.log("Location access restricted"));

    // Guarded Event Subscriptions
    window.addEventListener("deviceorientation", handleOrientation);
    window.addEventListener("devicemotion", handleMotion);
}

function handleOrientation(e) {
    if (e.alpha === null || e.alpha === undefined) return;
    document.getElementById("compass").innerText = Math.round(e.alpha) + "°";
}

function handleMotion(e) {
    let m = e.accelerationIncludingGravity;
    if (!m) return;

    let motion = Math.abs(m.x || 0) + Math.abs(m.y || 0) + Math.abs(m.z || 0);
    
    // Scale up raw sensor metrics for the visual telemetry bar
    addActivityValue(motion * 3.5);

    // Dynamic environmental event trigger check
    if (motion > 22 && Math.random() < 0.15) {
        generateSpiritMessage(true);
    }
}

function addActivityValue(val) {
    activity = Math.max(0, Math.min(100, val));
    graphData.push(activity);
    graphData.shift();
    
    // UI synchronization
    document.getElementById("activityText").innerText = Math.floor(activity) + "%";
    document.getElementById("barFill").style.width = activity + "%";
    renderTelemetryGraph();
}

function renderTelemetryGraph() {
    const c = document.getElementById("graph");
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    
    ctx.beginPath();
    ctx.lineWidth = 2;
    graphData.forEach((v, i) => {
        const x = (i / (graphData.length - 1)) * c.width;
        const y = c.height - (v / 100) * c.height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#00ff66";
    ctx.stroke();
}

// ==========================================
// UPGRADED SPIRIT ENGINE
// ==========================================
function generateSpiritMessage(auto = false) {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    
    // Randomize output structure variations
    const structurePool = ["classic", "omen", "oneWord", "cryptic"];
    const currentStructure = pick(structurePool);
    
    let msg = "";

    switch (currentStructure) {
        case "classic":
            msg = `${pick(words.names)} | ${pick(words.actions)} | ${pick(words.places)}`;
            break;
            
        case "omen":
            msg = pick(words.omens);
            break;
            
        case "oneWord":
            msg = pick(words.singleWords).split("").join(" ");
            break;
            
        case "cryptic":
            const randomDist = Math.floor(Math.random() * 5) + 1;
            msg = `DISTURBANCE DETECTED: ${randomDist}M AWAY | ${pick(words.singleWords)}`;
            break;
    }

    // Dom update configuration
    const spiritTextEl = document.getElementById("spiritText");
    spiritTextEl.innerText = msg;
    
    // Ominous glitch flash behavior
    spiritTextEl.style.color = "#ff3333";
    spiritTextEl.style.textShadow = "0 0 10px #ff3333";
    setTimeout(() => {
        spiritTextEl.style.color = "#fff";
        spiritTextEl.style.textShadow = "0 0 8px #00ff66";
    }, 150);

    // Prepend history logs
    let h = document.createElement("div");
    h.innerText = `> ${msg}`;
    h.style.color = currentStructure === "omen" ? "#ff3333" : "#00ff66";
    document.getElementById("history").prepend(h);

    logEvent(`EVP Stream: "${msg}" ${auto ? '(AUTO-TRIGGER)' : ''}`);
}

// ==========================================
// MAPPING SUBSYSTEM (LEAFLET DARK MODE)
// ==========================================
function initMap() {
    // Universal fallback fallback view initialization
    map = L.map("map").setView([0, 0], 2);
    
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        map.setView([lat, lon], 15);
        marker = L.marker([lat, lon]).addTo(map);
    }, () => {
        logEvent("Map hardware failure: Geolocation disallowed.");
    });
}

// ==========================================
// CAMERA MEDIA FLOW PIPELINE
// ==========================================
function startCamera() {
    const video = document.getElementById("video");
    if (streamRef) return; 

    navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" }, 
        audio: false 
    })
    .then(stream => {
        streamRef = stream;
        video.srcObject = stream;
    })
    .catch(err => {
        logEvent("Camera device stream blocked.");
        console.error(err);
    });
}

function stopCamera() {
    const video = document.getElementById("video");
    if (streamRef) {
        streamRef.getTracks().forEach(track => track.stop());
        streamRef = null;
        video.srcObject = null;
    }
}

function capturePhoto() {
    const video = document.getElementById("video");
    if (!streamRef) return;

    let c = document.createElement("canvas");
    c.width = video.videoWidth;
    c.height = video.videoHeight;
    c.getContext("2d").drawImage(video, 0, 0);

    try {
        let imgData = c.toDataURL("image/png");
        localStorage.setItem("lastEvidence", imgData);
        logEvent("Photo evidence secured in local vault.");
    } catch (e) {
        logEvent("Failed to capture photo stream target.");
    }
}

// ==========================================
// LOG ARCHIVAL UTILITY
// ==========================================
function logEvent(t) {
    let d = document.createElement("div");
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    d.innerText = `[${time}] ${t}`;
    document.getElementById("log").prepend(d);
}