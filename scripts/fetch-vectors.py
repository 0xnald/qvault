"""Fetch official public signature-verification cases; store no private keys."""
import hashlib
import json
import pathlib
import urllib.request

target = pathlib.Path(__file__).resolve().parents[1] / 'research/fixtures'
for family, parameter in [('ML-DSA', 'ML-DSA-65'), ('SLH-DSA', 'SLH-DSA-SHA2-128s')]:
    revision = 'FIPS204' if family == 'ML-DSA' else 'FIPS205'
    url = f'https://raw.githubusercontent.com/usnistgov/ACVP-Server/master/gen-val/json-files/{family}-sigVer-{revision}/internalProjection.json'
    with urllib.request.urlopen(url, timeout=120) as response:
        raw = response.read(50_000_000)
    data = json.loads(raw)
    cases = []
    for group in data['testGroups']:
        if group['parameterSet'] != parameter or group.get('signatureInterface') != 'external' or group.get('preHash') != 'pure':
            continue
        for case in group['tests']:
            cases.append({key: case.get(key, '') for key in ['tcId', 'pk', 'message', 'signature', 'context', 'testPassed']})
    if not cases:
        raise SystemExit(f'No external pure cases for {parameter}; inspect upstream schema')
    target.mkdir(exist_ok=True)
    report = {'algorithm': parameter, 'source': url, 'sha256': hashlib.sha256(raw).hexdigest(), 'cases': cases}
    (target / f'{family.lower()}-official.json').write_text(json.dumps(report, indent=2) + '\n')
    print(f'{parameter}: {len(cases)} official cases; source sha256 {report["sha256"]}')
