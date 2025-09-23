let socket;
let reconnectDelay = 1000;

function connect() {
    const titleEl = document.getElementById("title");
    const artistEl = document.getElementById("artist");
    const albumEl = document.getElementById("album");
    const statusEl = document.getElementById("playback-status");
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

function bindControlButton(buttonId, action) {
    const button = document.getElementById(buttonId);
    if (!button) {
        console.warn(`Button with id "${buttonId}" not found`);
        return;
    }

    button.addEventListener("click", () => {
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({
                type: "control",
                action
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
});

