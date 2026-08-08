import sys
import os

# Insert root directory into sys.path at position 0 so backend package resolves cleanly on Vercel
root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

from backend.main import app
