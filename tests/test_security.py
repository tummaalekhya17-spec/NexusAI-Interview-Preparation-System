import unittest
from server import rate_allowed, RATE_BUCKETS, RATE_LOCK
class SecurityTest(unittest.TestCase):
    def test_rate_limit(self):
        key=('test','local')
        with RATE_LOCK: RATE_BUCKETS.clear()
        self.assertTrue(rate_allowed(key,2))
        self.assertTrue(rate_allowed(key,2))
        self.assertFalse(rate_allowed(key,2))
        self.assertTrue(rate_allowed(('other','local'),2))
