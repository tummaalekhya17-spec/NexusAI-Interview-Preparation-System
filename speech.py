"""Optional Windows-local voice synthesis. No API key/network speech service required."""
import base64
import json
import os
import subprocess
import threading

LANGS = {"en-IN"}
LOCK = threading.BoundedSemaphore(1)
# User values are JSON on stdin, never executable PowerShell instructions.
POWERSHELL = r"""
$ErrorActionPreference = 'Stop'
$r = [Console]::In.ReadToEnd() | ConvertFrom-Json
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$m = New-Object System.IO.MemoryStream
try {
  $voices = @($s.GetInstalledVoices() | Where-Object {$_.Enabled} | ForEach-Object {$_.VoiceInfo})
  $v = $voices | Where-Object {$_.Culture.Name -eq $r.language} | Select-Object -First 1
  if (-not $v) { $v = $voices | Where-Object {$_.Culture.TwoLetterISOLanguageName -eq ($r.language.Split('-')[0])} | Select-Object -First 1 }
  $text = $r.text
  if (-not $v) {
    $v = $voices | Where-Object {$_.Culture.TwoLetterISOLanguageName -eq 'en'} | Select-Object -First 1
    $text = $r.english
  }
  if (-not $v) { throw 'No compatible installed Windows speech voice' }
  $s.SelectVoice($v.Name)
  $s.Rate = -1
  $s.SetOutputToWaveStream($m)
  $s.Speak($text)
  $s.SetOutputToNull()
  @{wav=[Convert]::ToBase64String($m.ToArray()); language=$v.Culture.Name} | ConvertTo-Json -Compress
} finally { $s.Dispose(); $m.Dispose() }
"""

def synthesize(text, english, language):
    if language not in LANGS:
        raise ValueError("Unsupported speech language")
    if os.name != "nt":
        raise RuntimeError("Windows-native speech is available only on Windows.")
    if not LOCK.acquire(blocking=False):
        raise RuntimeError("Voice engine is busy. Try again.")
    try:
        result = subprocess.run(
            ["powershell.exe", "-NoProfile", "-NonInteractive", "-Command", POWERSHELL],
            input=json.dumps({"text":text,"english":english,"language":language},ensure_ascii=True),
            capture_output=True, text=True, timeout=25, creationflags=getattr(subprocess,"CREATE_NO_WINDOW",0)
        )
        if result.returncode:
            raise RuntimeError("No compatible Windows speech voice. Enable a speech voice in Windows settings.")
        info = json.loads(result.stdout)
        wave = base64.b64decode(info["wav"],validate=True)
        if not (12<=len(wave)<=12_000_000 and wave[:4]==b"RIFF" and wave[8:12]==b"WAVE"):
            raise RuntimeError("Windows voice did not produce a valid audio file.")
        if not isinstance(info["language"],str) or len(info["language"])>30:
            raise RuntimeError("Unknown output voice.")
        return {"wav":info["wav"],"language":info["language"]}
    except (OSError, subprocess.SubprocessError, ValueError, KeyError, TypeError) as err:
        raise RuntimeError("Windows speech service failed. Try a browser voice or check Sound and Speech settings.") from err
    finally:
        LOCK.release()
