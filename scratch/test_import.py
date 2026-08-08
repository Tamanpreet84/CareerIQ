import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

try:
    from backend.main import app
    print("Backend import SUCCESS! App initialized.")
except Exception as e:
    print("Backend import FAILED:", e)
    import traceback
    traceback.print_exc()
