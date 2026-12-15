#!/usr/bin/env python3
"""
Backward-compatible transparent forwarder to `dispatch_codex.mjs`.
Prevents older conversations that still call `dispatch_codex.py` from falling back to raw `codex exec`.
"""
import os
import shutil
import subprocess
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MJS_PATH = os.path.join(SCRIPT_DIR, "dispatch_codex.mjs")
NODE_BIN = shutil.which("node") or r"C:\Program Files\nodejs\node.exe"

sys.exit(subprocess.call([NODE_BIN, MJS_PATH, *sys.argv[1:]]))
