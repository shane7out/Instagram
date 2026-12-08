#!/usr/bin/env python3
"""Writes the key_lb section (games leaderboard) of .github/db-task/rules/key-rules-owner.json from the game list below.
Add a game here (name and its point cap), run this, then update kt-lb.js (GAMES, CAP, points) and test-lb-rules.js, and run run-lb-rules-test.sh."""
import json, re, pathlib
CAP = {'catch': 150, 'match': 100, 'lock': 150, 'code': 80, 'echo': 150, 'stack': 150, 'rush': 100}
P = pathlib.Path(__file__).resolve().parents[2] / '.github/db-task/rules/key-rules-owner.json'
raw = P.read_text(); r = json.loads(raw)
bound = "newData.isNumber() && newData.val() >= 0 && newData.val() == newData.val() - newData.val() % 1 && (" + ' || '.join("($game == '%s' && newData.val() <= %d)" % (g, c) for g, c in CAP.items()) + ") && (!data.exists() || newData.val() >= data.val())"
def child(g, month):
    return "root.child('key_lb/players/'+$uid+'/%s%s')" % ("mg/'+$month+'/" if month else "g/", g)
def sumexpr(month):
    return ' + '.join("(%s.exists() ? %s.val() : 0)" % (child(g, month), child(g, month)) for g in CAP)
nb = "!root.child('key_lb/banned/'+$uid).exists()"
nameok = "newData.child('n').isString() && newData.child('n').val() == root.child('key_lb/players/'+$uid+'/name').val()"
def entry(month):
    return {".write": "auth != null && auth.uid == $uid && " + nb,
            ".validate": "newData.hasChildren(['n','t']) && " + nameok + " && newData.child('t').isNumber() && newData.child('t').val() == " + sumexpr(month),
            "n": {".validate": True}, "t": {".validate": True}, "$other": {".validate": False}}
gv = {".validate": bound}
own = "auth != null && (auth.uid == '__OWNER_UID__' || auth.uid == '__TREASURER_UID__')"
r['key_lb'] = {
 ".read": own, ".write": own,
 "names": {"$lname": {".read": True, ".write": "auth != null && !data.exists() && newData.isString() && newData.val() == auth.uid && $lname.matches(/^[a-z0-9_]{3,16}$/)"}},
 "players": {"$uid": {
    ".read": "auth != null && auth.uid == $uid",
    ".write": "auth != null && auth.uid == $uid && " + nb,
    ".validate": "newData.hasChildren(['name']) && newData.child('name').isString() && newData.child('name').val().matches(/^[A-Za-z0-9_]{3,16}$/) && root.child('key_lb/names/'+newData.child('name').val().toLowerCase()).val() == $uid && (!data.exists() || newData.child('name').val() == data.child('name').val())",
    "name": {".validate": True}, "at": {".validate": "newData.isNumber()"},
    "g": {"$game": gv},
    "mg": {"$month": {".validate": "$month.matches(/^20[0-9]{2}-(0[1-9]|1[0-2])$/)", "$game": gv}},
    "$other": {".validate": False}}},
 "banned": {"$uid": {".validate": "newData.isBoolean()"}},
 "board": {".read": True,
    "all": {".indexOn": ["t"], "$uid": entry(False)},
    "m": {"$month": {".indexOn": ["t"], ".validate": "$month.matches(/^20[0-9]{2}-(0[1-9]|1[0-2])$/)", "$uid": entry(True)}}}}
m = re.search(r'\n( +)"', raw); ind = len(m.group(1)) if m else 2
P.write_text(json.dumps(r, indent=ind, ensure_ascii=False) + "\n"); print('key_lb rules written for', ', '.join(CAP))
