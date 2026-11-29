"""Builds dist/LaunchpadTerminal.exe (one file: data server + web app + textures).
Usage:  pip install -r requirements.txt pyinstaller
        python build_exe.py"""
import subprocess, sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
WEB = HIER / "web"
cmd = [sys.executable, "-m", "PyInstaller", "--noconfirm", "--onefile", "--noconsole", "--name", "LaunchpadTerminal",
       "--distpath", str(HIER / "dist"), "--workpath", str(HIER / "build"), "--specpath", str(HIER / "build")]
for p in WEB.iterdir():
    cmd += ["--add-data", f"{p};{p.name if p.is_dir() else '.'}"]
cmd.append(str(HIER / "launchpad.py"))
subprocess.run(cmd, check=True)
print("done:", HIER / "dist" / "LaunchpadTerminal.exe")
