import ctypes 
import time 

from ctypes import POINTER, cast
from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume

KEYEVENTF_EXTENDEDKEY = 0x0001 
KEYEVENTF_KEYUP = 0x0002 

CLSCTX_INPROC_SERVER = 1
CLSCTX_INPROC_HANDLER = 2
CLSCTX_LOCAL_SERVER = 4
CLSCTX_REMOTE_SERVER = 16

CLSCTX_ALL = (CLSCTX_INPROC_SERVER |
              CLSCTX_INPROC_HANDLER |
              CLSCTX_LOCAL_SERVER  |
              CLSCTX_REMOTE_SERVER)

user32 = ctypes.WinDLL("user32", use_last_error=True) 

async def press_key(key): 
    user32.keybd_event(key, 0, KEYEVENTF_EXTENDEDKEY, 0) 
    time.sleep(0.05) 
    user32.keybd_event(key, 0, KEYEVENTF_EXTENDEDKEY | KEYEVENTF_KEYUP, 0)
    

def set_volume(level: int):
    level = max(0, min(level, 100))
    
    devices = AudioUtilities.GetSpeakers()
    interface = devices.Activate(
        IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
    
    volume = cast(interface, POINTER(IAudioEndpointVolume))
    
    volume.SetMasterVolumeLevelScalar(level / 100.0, None)

def get_volume():
    devices = AudioUtilities.GetSpeakers()
    interface = devices.Activate(
        IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
    
    volume = cast(interface, POINTER(IAudioEndpointVolume))

    level = volume.GetMasterVolumeLevelScalar() * 100

    return round(level)
