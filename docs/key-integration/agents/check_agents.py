#!/usr/bin/env python3
"""Checks the agent registry: every agent is draft-only unless the registry says why not, no agent can grant itself
permissions, every agent lists the actions that need the owner, and every agent has tests written down. Exit 1 on problems."""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(H, 'registry.json')))
ALLOWED = {'read_public_web', 'read_crm', 'read_inbox', 'write_draft_file', 'write_draft_text'}
MUST_BLOCK = {'publish', 'send_message', 'spend_money', 'delete', 'change_permissions'}
tests = open(os.path.join(H, 'AGENT_TESTS.md')).read() if os.path.exists(os.path.join(H, 'AGENT_TESTS.md')) else ''
bad = []
ids = set()
for a in R['agents']:
    i = a.get('id', '?')
    if i in ids: bad.append(i + ': duplicate id')
    ids.add(i)
    if a.get('mode') != 'draft_only': bad.append(i + ': mode must be draft_only')
    extra = set(a.get('may', [])) - ALLOWED
    if extra: bad.append(i + ': not an allowed permission: ' + ', '.join(sorted(extra)))
    miss = MUST_BLOCK - set(a.get('may_not_without_owner', []))
    if miss: bad.append(i + ': must list as owner-only: ' + ', '.join(sorted(miss)))
    if set(a.get('may', [])) & MUST_BLOCK: bad.append(i + ': an owner-only action is in "may"')
    if not a.get('approval'): bad.append(i + ': no approval rule')
    k = a.get('knowledge')
    if k:
        kp = os.path.join(H, k)
        if not os.path.exists(kp): bad.append(i + ': knowledge file missing')
        else:
            kd = json.load(open(kp))
            if a.get('enabled') and not kd.get('approved_by_owner'): bad.append(i + ': enabled but its facts are not approved by the owner')
    anchor = (a.get('tests') or '').split('#')[-1]
    if not anchor or not re.search(r'^## ' + re.escape(anchor) + r'\s*$', tests, re.M): bad.append(i + ': no test section "' + anchor + '" in AGENT_TESTS.md')
print('agents:', len(R['agents']), '| enabled:', sum(1 for a in R['agents'] if a.get('enabled')))
for b in bad: print('PROBLEM', b)
print('PASS' if not bad else 'FAIL')
sys.exit(1 if bad else 0)
