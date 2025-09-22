import os
from aiohttp import web
import asyncio
import json

import media_info

PUBLIC_FOLDER = 'public'

clients = set()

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
        except:
            pass
        await asyncio.sleep(0.5)

async def websocket_handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    clients.add(ws)
    
    try:
        async for msg in ws:
            pass
    except:
        pass
    finally:
        clients.discard(ws)
    
    return ws

def index_serve(request):
    return web.FileResponse(os.path.join(PUBLIC_FOLDER,'index.html'))

app = web.Application()
app.router.add_get('/ws', websocket_handler)
app.router.add_get('/', index_serve)
app.router.add_static('/', PUBLIC_FOLDER, show_index=False)

async def main():
    asyncio.create_task(send_media_info())
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "0.0.0.0", 8080)
    await site.start()
    print("Server run at 0.0.0.0:8080")
    await asyncio.Event().wait()

if __name__ == '__main__':
    asyncio.run(main())
    