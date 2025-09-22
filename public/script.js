let socket;
let reconnectDelay = 1000;

function connect() {
    const titleEl = document.getElementById("title");
    const artistEl = document.getElementById("artist");
    const albumEl = document.getElementById("album");
    const statusEl = document.getElementById("playback-status");

    socket = new WebSocket(`ws://${location.host}/ws`);

    socket.onopen = () => {
        console.info("WebSocket connected");
        statusEl.textContent = "Connected";
        reconnectDelay = 1000; // reset backoff
    };

    socket.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            titleEl.textContent = data.title || "Unknown";
            artistEl.textContent = data.artist || "Unknown";
            albumEl.textContent = data.album || "Unknown";
            statusEl.textContent = data.status || "Unknown";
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

function bindControlButton(buttonId, action, socket) {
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
            // console.info(`Sent ${action} command`);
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

    bindControlButton("play-btn", "play", socket);
    bindControlButton("pause-btn", "pause", socket);
});
