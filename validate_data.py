import json
from pathlib import Path

ROOT = Path(__file__).parent
with (ROOT / 'data/questions/grammar.json').open(encoding='utf-8') as f:
    grammar = json.load(f)
with (ROOT / 'data/questions/passages.json').open(encoding='utf-8') as f:
    passages = {p['id'] for p in json.load(f)}

errors = []
seen = set()
for grammar_id in grammar:
    path = ROOT / 'data' / 'questions' / f'{grammar_id}.json'
    if not path.exists():
        errors.append(f'Missing question file: {path.relative_to(ROOT)}')
        continue
    questions = json.loads(path.read_text(encoding='utf-8'))
    for q in questions:
        qid = q.get('id')
        if qid in seen:
            errors.append(f'Duplicate question id: {qid}')
        seen.add(qid)
        if q.get('grammarId', grammar_id) != grammar_id:
            errors.append(f'{qid}: grammarId does not match file name')
        if q.get('type') not in (1, 2, 3):
            errors.append(f'{qid}: type must be 1, 2, or 3')
        if q.get('type') in (1, 3) and q.get('answer') not in q.get('options', []):
            errors.append(f'{qid}: answer is not in options')
        if q.get('type') == 2:
            if len(q.get('parts', [])) != 4 or len(q.get('answerParts', [])) != 4:
                errors.append(f'{qid}: type 2 needs four parts')
            if not 0 <= q.get('starIndex', 2) < 4:
                errors.append(f'{qid}: starIndex must be 0..3')
        if q.get('type') == 3 and q.get('passageId') not in passages:
            errors.append(f'{qid}: unknown passageId')

if errors:
    print('\n'.join(errors))
    raise SystemExit(1)
print(f'OK: {len(grammar)} grammar entries, {len(seen)} questions, {len(passages)} passages.')
