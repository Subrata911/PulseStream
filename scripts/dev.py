#!/usr/bin/env python3
"""Run Django backend and Vite frontend together for local development."""

import os
import signal
import socket
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BACKEND_DIR = ROOT / "backend"
FRONTEND_DIR = ROOT / "frontend"
BACKEND_PYTHON = BACKEND_DIR / "venv" / "bin" / "python"


def is_port_in_use(host: str, port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.5)
        return sock.connect_ex((host, port)) == 0


def main() -> int:
    processes: list[subprocess.Popen] = []

    def shutdown(*_):
        for proc in processes:
            if proc.poll() is None:
                proc.terminate()
        for proc in processes:
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()

    signal.signal(signal.SIGINT, shutdown)
    signal.signal(signal.SIGTERM, shutdown)

    if is_port_in_use("127.0.0.1", 8000):
        print("[dev] Django backend already running on http://127.0.0.1:8000")
    else:
        py = str(BACKEND_PYTHON if BACKEND_PYTHON.exists() else sys.executable)
        print("[dev] Starting Django backend on http://127.0.0.1:8000 ...")
        backend_proc = subprocess.Popen(
            [py, "manage.py", "runserver", "8000"],
            cwd=str(BACKEND_DIR),
            env=os.environ.copy(),
        )
        processes.append(backend_proc)

    print("[dev] Starting Vite frontend on http://localhost:5173 ...")
    frontend_proc = subprocess.Popen(
        ["npm", "run", "dev"],
        cwd=str(FRONTEND_DIR),
        env=os.environ.copy(),
    )
    processes.append(frontend_proc)

    try:
        while True:
            for proc in processes:
                code = proc.poll()
                if code is not None:
                    shutdown()
                    return code
            time.sleep(0.5)
    except KeyboardInterrupt:
        shutdown()
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
