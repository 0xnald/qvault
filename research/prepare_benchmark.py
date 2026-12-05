"""Extract public official ACVP cases from a pinned research checkout. No secrets copied."""
import json
import pathlib
import subprocess
import sys

root = pathlib.Path(__file__).resolve().parent
vendor = root / 'vendor' / 'evm-ml-dsa-verifier'
expected = 'cca262b537a5ac2ee55efb427e5c61de0308e566'
actual = subprocess.check_output(['git', '-C', str(vendor), 'rev-parse', 'HEAD'], text=True).strip()
if actual != expected:
    raise SystemExit('Unexpected verifier revision')
sys.path.insert(0, str(vendor / 'prepare'))
import prepare  # noqa: E402

source = json.loads((vendor / 'tools/fixtures/acvp_data/mldsa44.json').read_text())
cases = []
selected = [('sigVer', v) for v in source['sigVer']['pure']]
selected += [('sigGen', v) for v in source['sigGen']['pure'] if v['context'] == '']
for category, v in selected:
    cases.append({'source': category, 'tcId': v['tcId'], 'pk': '0x' + v['pk'],
                  'message': '0x' + v['message'], 'signature': '0x' + v['signature'],
                  'context': '0x' + v['context'], 'expected': v.get('testPassed', True),
                  'emptyContextExpected': v.get('testPassed', True) and v['context'] == '',
                  'blob': '0x' + prepare.build(bytes.fromhex(v['pk'])).hex()})
out = root / 'fixtures'
out.mkdir(exist_ok=True)
(out / 'acvp-mldsa44.json').write_text(json.dumps({'vendorCommit': actual, 'provenance': source['_provenance'], 'cases': cases}, indent=2) + '\n')
print(f'Extracted {len(cases)} public cases; private fields excluded.')
