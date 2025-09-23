import ctypes 
import time 

KEYEVENTF_EXTENDEDKEY = 0x0001 
KEYEVENTF_KEYUP = 0x0002 

user32 = ctypes.WinDLL("user32", use_last_error=True) 

async def press_key(key): 
    user32.keybd_event(key, 0, KEYEVENTF_EXTENDEDKEY, 0) 
    time.sleep(0.05) 
    user32.keybd_event(key, 0, KEYEVENTF_EXTENDEDKEY | KEYEVENTF_KEYUP, 0)
    