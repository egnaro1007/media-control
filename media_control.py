from winkey import press_key

VK_MEDIA_PLAY_PAUSE = 0xB3
VK_MEDIA_NEXT_TRACK = 0xB0
VK_MEDIA_PREV_TRACK = 0xB1

async def play_pause():
    await press_key(VK_MEDIA_PLAY_PAUSE)

async def play():
    raise NotImplementedError("play() not implemented yet")

async def pause():
    raise NotImplementedError("pause() not implemented yet")

async def next_track():
    await press_key(VK_MEDIA_NEXT_TRACK)

async def previous_track():
    await press_key(VK_MEDIA_PREV_TRACK)

async def set_volume(level=None):
    raise NotImplementedError("set_volume() not implemented yet")

async def seek(position=None):
    raise NotImplementedError("seek() not implemented yet")
