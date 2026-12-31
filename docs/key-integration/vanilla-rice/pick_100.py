#!/usr/bin/env python3
"""Picks a starting 100 people for Vanilla Rice (Shane 2026-12-31: "build out like 100 active followers in the area").
Source: people with Las Vegas evidence in Shane's lists (Vegas accounts' following lists, story viewers, or Vegas words in the name), minus restaurants,
businesses, media, hotels, blocked and removed accounts. Ranked by how many lists each is in, plus a bonus when the owner @realvanillarice_ follows them, then follower count.
'Active' and 'in the area' cannot be measured from here: Shane checks each profile. Idempotent: re-running replaces the same 100."""
import json, re, collections, os
R = os.path.dirname(os.path.abspath(__file__)) + '/../../..'
SEED = R + '/sites/key-technologies/key-platform/ig-seed-b4bfdb4db5b6e67669f32c1f.json'
page = open(R + '/sites/key-technologies/story-viewers.html').read()
RESTO = re.compile(re.search(r"var RESTO=/(.*?)/;", page).group(1))
NOTE = re.compile(re.search(r"RESTO_NOTE=/(.*?)/(?:[a-z]*)[;,]", page).group(1))
CAT = {'hot','fav','lvr','cm','hotels','golf','biz','law','newcre','helena','philclients','foodtrucks','infl','catering','suppliers','helenaplaces'}
FID = 'vanillaricelv'
s = json.load(open(SEED))
s['found'] = [x for x in s['found'] if x[2] != FID]
lists = collections.defaultdict(set); names = {}; typ = {}
for x in s['found']:
    lists[x[0]].add(x[2]); names.setdefault(x[0], x[1].split(' | ')[0])
    if len(x) > 3: typ[x[0]] = x[3]
# Vegas evidence: in at least one list that came from a Las Vegas account (following lists of Vegas accounts, story viewers),
# or Las Vegas words in the handle or name. Accounts only in the owner's own Following list (tech, celebrity, AI) are NOT enough.
VEGAS = {'lvp','rof','ob','unlokt','jm','jt','traphibachi','antonio_loves_wings','wynnlasvegas','saffronloungelv','lsf','vbh'}
LV = re.compile(r'vegas|\blv\b|lv$|^lv|702|sin.?city|henderson|summerlin|nevada')
NOTPERSON = re.compile(r'hotel|resort|casino|\bspa\b|journal|review|news|eater|magazine|radio|\btv\b|official|wynn|bellagio|cosmopolitan|venetian|mgm|caesars|aria|\bsocal\b|california|\bla\b|las vegas$|^vegas$|scoop|tours?\b|studio|agency|marketing|media|group|llc|inc\b|foundation|school|church|university|knights|chamber|residences|gallery|grand.?prix|chinatown|downtownsummerlin|\\bdtlv\\b|prime\\b')
cand = []
for h, l in lists.items():
    if h in (FID, 'realvanillarice_') or h in s.get('blocked', []) or h in s['drop']: continue
    nm = names[h].lower()
    if typ.get(h) in ('r', 'b') or RESTO.search(h) or NOTE.search(nm) or NOTPERSON.search(h + ' ' + nm): continue
    lv = LV.search(h + ' ' + nm)
    if len(l & VEGAS) < 2 and not lv: continue   # one Vegas list is not enough: Vegas accounts also follow tech and celebrity accounts
    n = len([x for x in l if x not in CAT])
    score = n + (2 if 'vr' in l else 0) + (1 if lv else 0)
    cand.append((h, names[h], score, s['fol'].get(h, 0)))
cand.sort(key=lambda c: (-c[2], -c[3], c[0]))
pick = cand[:400]   # a pool: the page gives Zach the first 100 that Shane has NOT already messaged
s['lists'][FID] = 'Vanilla Rice pool (for Zach)'
for h, n, _, _ in pick: s['found'].append([h, n + ' | picked for Vanilla Rice', FID, 'p'])
s.setdefault('src', {})[FID] = {'k': [c[0] for c in pick]}
for k in ('top',):
    if FID in s[k]: s[k].remove(FID)
    s[k].insert(0, FID)
json.dump(s, open(SEED, 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump([{'handle': c[0], 'name': c[1], 'lists': c[2], 'followers': c[3]} for c in pick], open(os.path.dirname(os.path.abspath(__file__)) + '/VANILLA_RICE_100.json', 'w'), indent=1, ensure_ascii=False)
print('picked', len(pick), 'of', len(cand), 'candidates')
