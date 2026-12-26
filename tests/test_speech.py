"""Validate Windows speech adapter with a mocked subprocess, not actual sound."""
import unittest
from unittest.mock import patch
from pathlib import Path
from types import SimpleNamespace
import base64, json, sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import speech
class SpeechTest(unittest.TestCase):
    def test_reject_unsupported_language(self):
        with self.assertRaises(ValueError):
            speech.synthesize("Hello","Hello","bad")
    def test_windows_synthesis_uses_data_not_script(self):
        data=base64.b64encode(b"RIFF\x00\x00\x00\x00WAVEfmt ").decode()
        completed=SimpleNamespace(returncode=0,stdout=json.dumps({"wav":data,"language":"en-US"}))
        sample='తెలుగు; $(not a command)'
        with patch.object(speech.os,"name","nt"), patch.object(speech.subprocess,"run",return_value=completed) as run:
            result=speech.synthesize(sample,"English question","en-IN")
        self.assertEqual(result["language"],"en-US")
        self.assertEqual(json.loads(run.call_args.kwargs["input"])["text"],sample)
        self.assertNotIn(sample,run.call_args.args[0])
    def test_windows_failure_releases_lock(self):
        with patch.object(speech.os,"name","nt"), patch.object(speech.subprocess,"run",return_value=SimpleNamespace(returncode=1)):
            with self.assertRaises(RuntimeError): speech.synthesize("Hello","Hello","en-IN")
        self.assertTrue(speech.LOCK.acquire(blocking=False))
        speech.LOCK.release()
