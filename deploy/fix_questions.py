"""
One-off, re-runnable data repairs for public/data/bcs_questions.json.
Run:  python deploy/fix_questions.py
Every fix is keyed by question id and is idempotent.
"""
import json
import re
import sys
from pathlib import Path

PATH = Path(__file__).resolve().parent.parent / 'public' / 'data' / 'bcs_questions.json'
LETTERS_BN = ['ক', 'খ', 'গ', 'ঘ']

data = json.loads(PATH.read_text(encoding='utf-8'))
qs = data['questions']
by_id = {q['id']: q for q in qs}
log = []


def setq(qid, **kw):
    q = by_id[qid]
    for k, v in kw.items():
        if q.get(k) != v:
            q[k] = v
            log.append(f'{qid} {q["b"]} Q{q["qn"]}: set {k}')


# --- 1. Specific verified corrections -------------------------------------
# 44th BCS Q98 — OCR errors. Official: "১৮ এবং ৭২ এর গুণোত্তর গড়", options ৪৫, ১২৯৬, ৩৬, ৪ (ans ৩৬)
setq(1199,
     q='১৮ এবং ৭২ এর গুণোত্তর গড় কোনটি?',
     o=['৪৫', '১২৯৬', '৩৬', '৪'], ci=2, ca='গ',
     ex='গুণোত্তর গড় = √(১৮ × ৭২) = √১২৯৬ = ৩৬')

# 44th BCS Q95 — third option was scraped MathJax HTML. Official options: 0.1, 0.01, 1/10000, 0.001
q = by_id[1196]
if '<span' in q['o'][2]:
    setq(1196, o=['0.1', '0.01', '\\frac{1}{10000}', '0.001'])

# 41st BCS Q148 — 'regarding' is a preposition (explanation agrees); drop junk 'a/an'
setq(1753, o=['gerund', 'apposition', 'preposition', 'conjunction'], ci=2, ca='গ')

# 11th BCS Q85 — options carried their own letter prefixes + a 5th "source" line
setq(5540, o=['৩৭.৩৯ ইঞ্চি', '৩৯.৩৭ ইঞ্চি', '৩৬.৪৭ ইঞ্চি', '৩৮.৫৫ ইঞ্চি'], ci=1, ca='খ',
     ex='সূত্র: ১ মিটার = ৩৯.৩৭ ইঞ্চি')

# --- 2. Extra junk options (5th/6th) -> keep the 4 real ones ---------------
for q in qs:
    if len(q['o']) > 4 and (q['ci'] is None or q['ci'] < 4):
        old = q['o']
        q['o'] = old[:4]
        log.append(f'{q["id"]} {q["b"]} Q{q["qn"]}: trimmed options {len(old)}->4 (dropped {old[4:]})')

# --- 3. Text clean-up in every field --------------------------------------
def clean(s):
    if not isinstance(s, str):
        return s
    t = s
    t = re.sub(r'\\n(?![a-z])', '\n', t)                       # literal "\n"
    t = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), t)  # literal "√"
    t = t.replace('\\১', '১')                                  # stray backslash before Bengali digit
    if '<span' in t or '<nobr' in t:                           # any leftover scraped HTML
        t = re.sub(r'<[^>]+>', '', t)
    return t

for q in qs:
    for k in ('q', 'ex'):
        if k in q:
            n = clean(q[k])
            if n != q[k]:
                q[k] = n
                log.append(f'{q["id"]} {q["b"]} Q{q["qn"]}: cleaned {k}')
    new_o = [clean(o) for o in q['o']]
    if new_o != q['o']:
        q['o'] = new_o
        log.append(f'{q["id"]} {q["b"]} Q{q["qn"]}: cleaned options')

# --- 4. Sanity checks -----------------------------------------------------
problems = []
for q in qs:
    if not q['q'].strip():
        problems.append((q['id'], 'empty question'))
    if len(q['o']) != 4:
        problems.append((q['id'], f'{len(q["o"])} options'))
    if any(not str(o).strip() for o in q['o']):
        problems.append((q['id'], 'empty option'))
    if q['ci'] is not None and not (0 <= q['ci'] < len(q['o'])):
        problems.append((q['id'], f'ci out of range {q["ci"]}'))
    for f in [q['q'], *q['o'], q.get('ex') or '']:
        if re.search(r'<(span|div|nobr|script|br)\b', f):
            problems.append((q['id'], 'html left'))

PATH.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print('\n'.join(log) or 'nothing to change')
print(f'{len(log)} changes; remaining problems: {problems[:20]} (total {len(problems)})')
