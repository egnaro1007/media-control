from winkey import press_key

import winkey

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

async def set_volume(level=0):
    winkey.set_volume(level)

async def change_volume(value):
    new_volume = winkey.get_volume() + value
    new_volume = max(0, new_volume)
    new_volume = min(new_volume, 100)
    winkey.set_volume(new_volume)

async def seek(position=None):
    raise NotImplementedError("seek() not implemented yet")
