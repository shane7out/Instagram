#!/usr/bin/env python3
"""Shane 2026-12-08: "I want to be able to send them the link and it automatically goes to the right one" — a link to
one specific game (not just games.html) should both open straight to that game AND show that game's own name when
shared, not the generic "Key Catch" text every tab used to share. GitHub Pages is static, so a URL fragment (games.html#rush)
can change what the PAGE does once it loads, but a link-preview crawler never runs that JavaScript and never sees the
fragment at all - it only ever sees games.html's one, fixed <title>/og:title. The only way to get a different preview per
game is a separate small page per game, each with its own title/description, that immediately sends a real visitor on to
the right tab on games.html.

Generates sites/key-technologies/games-<slug>.html (one per game): noindex, canonical to games.html, instant redirect
(meta refresh + location.replace) to games.html#<tab>. Run after changing GAMES below:
    python3 docs/key-integration/build_game_share_pages.py
"""
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = os.path.join(ROOT, 'sites', 'key-technologies')

# slug (file name games-<slug>.html), tab id (matches data-g / the gm-panel id in games.html), display name, the game's own note text
GAMES = [
    ("key-catch", "catch", "Key Catch", "Tap the gold keys before they fall. Do not tap the dark bolts. 30 seconds. A game of skill, no chance and no money."),
    ("key-match", "match", "Key Match", "Flip two cards at a time and find all 8 pairs. Fewer moves earn more play credits. A game of memory, no chance and no money."),
    ("lock-pick", "lock", "Lock Pick", "Tap Pick when the needle is inside the lit zone. Each lock is faster and the zone is smaller. Three missed tries and it is over. A game of timing, no chance and no money."),
    ("code-cracker", "code", "Code Cracker", "Crack the secret 4-number code in 8 tries. After each guess, filled blue dots mean a right number in the right place, outlined dots mean a right number in the wrong place. A game of logic, no chance and no money."),
    ("key-echo", "echo", "Key Echo", "Watch the keys light up, then tap them in the same order. Every round adds one more. A game of memory, no chance and no money."),
    ("key-stack", "stack", "Key Stack", "A block slides left and right. Tap to drop it on the tower. Anything that hangs over is cut off, so the next block gets smaller. A game of timing, no chance and no money."),
    ("number-rush", "rush", "Number Rush", "Tap the numbers 1 to 25 in order as fast as you can. A wrong tap adds one second. A game of speed and focus, no chance and no money."),
    ("order-up", "order", "Order Up", "Serve each ticket: tap the food in the order shown. Every ticket is longer than the last. A wrong tap costs a life. A game of speed and focus, no chance and no money."),
]

TPL = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Play {name} | KeyTechnologies.si</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{note}">
<meta name="theme-color" content="#0f171e">
<link rel="icon" href="apple-touch-icon.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta http-equiv="refresh" content="0; url=/games.html#{tab}">
<link rel="canonical" href="https://keytechnologies.si/games.html">
<meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:title" content="Play {name} | KeyTechnologies.si"><meta property="og:description" content="{note}"><meta property="og:url" content="https://keytechnologies.si/games-{slug}.html"><meta property="og:image" content="https://keytechnologies.si/og-games-v2.png"><meta name="twitter:card" content="summary_large_image">
<script>location.replace("/games.html#{tab}")</script></head>
<body style="background:#0f171e;color:#f6f8fb;font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;text-align:center;padding:60px 20px">
<p>Opening {name}&hellip; <a href="/games.html#{tab}" style="color:#4cc3f1">Tap here if it does not open on its own.</a></p>
</body></html>
"""

def main():
    for slug, tab, name, note in GAMES:
        path = os.path.join(SITE, 'games-%s.html' % slug)
        html = TPL.format(name=name, note=note, tab=tab, slug=slug)
        open(path, 'w', encoding='utf-8').write(html)
        print('wrote', path)

if __name__ == '__main__':
    main()
