from winsdk.windows.media.control import GlobalSystemMediaTransportControlsSessionManager as MediaManager
from winsdk.windows.media.control import GlobalSystemMediaTransportControlsSessionPlaybackStatus

import winkey

async def get_media_info():
    sessions = await MediaManager.request_async()
    current_session = sessions.get_current_session()
    
    if not current_session:
        # print("No active media session found")
        return None

    info = await current_session.try_get_media_properties_async()
    title = info.title
    artist = info.artist
    album_title = info.album_title

    playback_info = current_session.get_playback_info()
    status = playback_info.playback_status if playback_info else None

    return {
        "title": title,
        "artist": artist,
        "album": album_title,
        "status": status
    }

def get_volume_level_scalar():
    return winkey.get_volume()