#!/usr/bin/env python3
"""Builds every brand, serves the site on a spare port, and runs tests/suite.js for each brand.
    python3 docs/key-integration/restaurant-app/run_tests.py            (all brands)
    python3 docs/key-integration/restaurant-app/run_tests.py sample-pizzeria
Needs Playwright (already installed for the sessions); nothing is downloaded."""
import os, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SITE = os.path.join(ROOT, 'sites', 'key-technologies'); PORT = '8741'
slugs = sys.argv[1:] or sorted(x for x in os.listdir(os.path.join(HERE, 'brands')) if not x.startswith('_'))
subprocess.run([sys.executable, os.path.join(HERE, 'build.py')] + slugs, check=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', PORT, '--directory', SITE], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.2); bad = 0
try:
    node_path = subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()
    for s in slugs:
        r = subprocess.run(['node', os.path.join(HERE, 'tests', 'suite.js'), 'http://localhost:' + PORT, s], env=dict(os.environ, NODE_PATH=node_path))
        bad += r.returncode != 0
finally:
    srv.terminate()
print('ALL PASS' if not bad else '%d brand(s) FAILED' % bad); sys.exit(1 if bad else 0)
