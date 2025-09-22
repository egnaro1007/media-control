let socket;
let reconnectDelay = 1000;

let currentStatus = null;

function updateToggleButton(status) {
    const toggleBtn = document.getElementById("toggle-btn");
    if (!toggleBtn) return;

    if (status === 4) { // Playing
        toggleBtn.textContent = "⏸ Pause";
        toggleBtn.dataset.action = "pause";
    } else if (status === 5) { // Paused
        toggleBtn.textContent = "▶ Play";
        toggleBtn.dataset.action = "play";
    } else if (status === -1) { // Disconnected
        toggleBtn.textContent = "Connecting ..."
        toggleBtn.dataset.action = null;
    } else {
        toggleBtn.textContent = "Play Something!";
        toggleBtn.dataset.action = "";
    }
}

function connect() {
    const titleEl = document.getElementById("title");
    const artistEl = document.getElementById("artist");
    const albumEl = document.getElementById("album");
    const statusEl = document.getElementById("playback-status");
    const toggleBtn = document.getElementById("toggle-btn")

    socket = new WebSocket(`ws://${location.host}/ws`);

    socket.onopen = () => {
        console.info("WebSocket connected");
        statusEl.textContent = "Connected";
        updateToggleButton(currentStatus)
        reconnectDelay = 1000; // reset backoff
    };

    socket.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);

            titleEl.textContent = data.title || "Unknown";
            artistEl.textContent = data.artist || "Unknown";
            albumEl.textContent = data.album || "Unknown";
            statusEl.textContent = data.status || "Unknown";

            if (currentStatus !== data.status) {
                currentStatus = data.status;
                updateToggleButton(currentStatus);
            }
        } catch (err) {
            console.error("Invalid JSON:", err);
        }
    };

    socket.onclose = () => {
        console.warn("WebSocket closed. Reconnecting...");
        statusEl.textContent = "Disconnected";
        updateToggleButton(-1);
        setTimeout(connect, reconnectDelay);
        reconnectDelay = Math.min(reconnectDelay * 2, 30000);
    };

    socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        socket.close();
    };
}

function bindControlButton(buttonId, socket) {
    const button = document.getElementById(buttonId);
    if (!button) {
        console.warn(`Button with id "${buttonId}" not found`);
        return;
    }

    button.addEventListener("click", () => {
        const action = button.dataset.action; // read dynamic action
        if (!action) {
            console.warn("No action set for button");
            return;
        }

        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({
                type: "control",
                action
            }));
        } else {
            console.warn("WebSocket not connected");
        }
    });
}


document.addEventListener("DOMContentLoaded", () => {
    connect();

    // const reconnectBtn = document.getElementById("reconnect-btn");
    // if (reconnectBtn) {
    //     reconnectBtn.addEventListener("click", () => {
    //         console.log("Manual reconnect triggered");
    //         if (socket && socket.readyState !== WebSocket.CLOSED) {
    //             socket.close();
    //         } else {
    //             connect();
    //         }
    //     });
    // }

    // bindControlButton("play-btn", "play", socket);
    // bindControlButton("pause-btn", "pause", socket);
    bindControlButton("toggle-btn", socket);
});
