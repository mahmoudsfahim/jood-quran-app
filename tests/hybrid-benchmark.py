"""Replay a labeled manifest through a running local Jood server. No external requests."""
import sys
import json
import time
import http.client
from pathlib import Path

for name in sys.argv[1:]:
    manifest = Path(name)
    for item in json.loads(manifest.read_text()):
        ref = f"{item['surah']}:{item['ayah']}"
        audio = (manifest.parent / item['file']).read_bytes()
        conn = http.client.HTTPConnection('127.0.0.1', 8790, timeout=100)
        start = time.monotonic()
        conn.request('POST', '/api/v1/review', audio, {
            'Content-Type': 'application/octet-stream',
            'X-Jood-Start': ref, 'X-Jood-End': ref, 'X-Jood-Slow': item.get('slow','0')})
        response = conn.getresponse()
        result = json.loads(response.read())
        conn.close()
        if response.status not in (200,422) or result.get('check') == 'unavailable':
            raise RuntimeError((item['file'],response.status,result.get('check')))
        flags = [f"{r['kind']}:{r['index']}" for r in result.get('rows', [])
                 if r['kind'] in ('missing','changed','extra')]
        print(json.dumps(dict(file=item['file'], flags=flags, status=response.status,
                              check=result.get('check','skipped'),
                              ms=round((time.monotonic()-start)*1000))),flush=True)
