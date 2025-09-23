import os
import asyncio
import json
from aiohttp import web

import media_info
import media_control

clients = set()

PUBLIC_FOLDER = "public"

control_actions = {
    "playpause": lambda mc, v:mc.play_pause(),
    "play": lambda mc, v: mc.play(),
    "pause": lambda mc, v: mc.pause(),
    "next": lambda mc, v: mc.next_track(),
    "previous": lambda mc, v: mc.previous_track(),
    "volume": lambda mc, v: mc.set_volume(v),
    "seek": lambda mc, v: mc.seek(v),
}


async def send_media_info():
    while True:
        try:
            info = await media_info.get_media_info()
            if info and clients:
                msg = json.dumps(info)
                dead = []
                for ws in clients:
                    try:
                        if ws.closed:
                            dead.append(ws)
                        else:
                            await ws.send_str(msg)
                    except:
                        dead.append(ws)

                for ws in dead:
                    clients.discard(ws)
        except Exception as e:
            print("send_media_info error:", e)
        await asyncio.sleep(0.5)


async def handle_control(ws, data):
    action = data.get("action")
    value = data.get("value")

    try:
        if action in control_actions:
            await control_actions[action](media_control, value)
        else:
            await ws.send_str(json.dumps({
                "type": "error",
                "error": f"Unknown action: {action}"
            }))
            return

        # Success ACK
        await ws.send_str(json.dumps({
            "type": "ack",
            "action": action,
            "status": "ok"
        }))
    except Exception as e:
        print("Control handler error:", e)
        await ws.send_str(json.dumps({
            "type": "error",
            "error": str(e)
        }))


async def websocket_handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    clients.add(ws)

    try:
        async for msg in ws:
            if msg.type != web.WSMsgType.TEXT:
                continue

            try:
                data = json.loads(msg.data)
                msg_type = data.get("type")

                if msg_type == "control":
                    await handle_control(ws, data)
            except json.JSONDecodeError:
                await ws.send_str(json.dumps({
                    "type": "error",
                    "error": "Invalid JSON"
                }))
    except Exception as e:
        print("WebSocket error:", e)
    finally:
        clients.discard(ws)

    return ws


def index_serve(request):
    return web.FileResponse(os.path.join(PUBLIC_FOLDER, "index.html"))


def create_app():
    app = web.Application()
    app.router.add_get("/ws", websocket_handler)
    app.router.add_get("/", index_serve)
    app.router.add_static("/", PUBLIC_FOLDER, show_index=False)
    return app

async def main():
    app = create_app()
    asyncio.create_task(send_media_info())
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "0.0.0.0", 8080)
    await site.start()
    print("Server running at http://0.0.0.0:8080")
    await asyncio.Event().wait()


if __name__ == "__main__":
    asyncio.run(main())
