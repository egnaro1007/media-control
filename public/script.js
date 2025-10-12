let socket;
let reconnectDelay = 1000;
let currentVolume;

function connect() {
    const titleEl = document.getElementById("title");
    const artistEl = document.getElementById("artist");
    const albumEl = document.getElementById("album");
    const statusEl = document.getElementById("playback-status");
    const volumeEl = document.getElementById('volume');
    const playpauseBtnEl = document.getElementById("toggle-btn");

    socket = new WebSocket(`ws://${location.host}/ws`);

    socket.onopen = () => {
        console.info("WebSocket connected");
        statusEl.textContent = "Connected";
        reconnectDelay = reconnectDelay;
    };

    socket.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            titleEl.textContent = data.title || "Unknown";
            artistEl.textContent = data.artist || "Unknown";
            albumEl.textContent = data.album || "Unknown";

            currentVolume = Number.isNaN(parseInt(data.volume)) ? 0 : parseInt(data.volume);
            volumeEl.setAttribute("value", currentVolume);
            volumeEl.dispatchEvent(new Event('input'));
            
            currentStatus = data.status
            statusEl.textContent = data.status || "Unknown";

            if (currentStatus === 4) { // Playing
                playpauseBtnEl.textContent = "⏸ Pause";
            } else if (currentStatus === 5) { // Paused
                playpauseBtnEl.textContent = "▶ Play";
            }  else {
                playpauseBtnEl.textContent = "Play Something!";
            }
        } catch (err) {
            console.error("Invalid JSON:", err);
        }
    };

    socket.onclose = () => {
        console.warn("WebSocket closed. Reconnecting...");
        statusEl.textContent = "Disconnected";
        setTimeout(connect, reconnectDelay);
        reconnectDelay = Math.min(reconnectDelay * 2, 30000);
    };

    socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        socket.close();
    };
}

function bindControlButton(buttonId, action, value) {
    const button = document.getElementById(buttonId);
    if (!button) {
        console.warn(`Button with id "${buttonId}" not found`);
        return;
    }

    button.addEventListener("click", () => {
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({
                type: "control",
                action,
                value
            }));
        } else {
            console.error("WebSocket not connected");
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    connect();

    bindControlButton("toggle-btn", "playpause");
    bindControlButton("next-btn", "next");
    bindControlButton("prev-btn", "previous");
    bindControlButton("volume-down-btn", "volumechange", "-1");
    bindControlButton("volume-up-btn", "volumechange", "1");

    // bindControlButton("volume-10-btn", "volume", "10");
    // bindControlButton("volume-50-btn", "volume", "50");
    // bindControlButton("volume-100-btn", "volume", "100");
});

