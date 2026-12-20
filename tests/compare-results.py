"""Score one labeled manifest against three JSONL runs; print summaries, emit CSV."""
import csv
import json
from pathlib import Path
from statistics import median
import sys

manifest, directory, destination = map(Path, sys.argv[1:])
cases = json.loads(manifest.read_text())
with destination.open('w', encoding='utf-8-sig', newline='') as output:
    writer = csv.writer(output)
    writer.writerow(['النموذج', 'المقطع', 'السورة', 'الآية', 'الخطأ المطلوب (من صفر)',
                     'التنبيهات', 'رفض التحليل', 'التنبيهات بعد توحيد الياء', 'رفض بعد التوحيد',
                     'مدة الصوت بالثواني', 'زمن التحليل بالمللي ثانية'])
    for mode in ('baseline', 'rnnt', 'ctc'):
        rows = list(map(json.loads, (directory / (mode+'.jsonl')).read_text().splitlines()))
        if not rows or len(rows) != len(cases):
            raise ValueError('Incomplete run: '+mode)
        for c, row in zip(cases, rows):
            if row['file'] != c['file'] or row['mode'] != mode:
                raise ValueError('Inconsistent manifest or model')
            writer.writerow([mode, c['file'], c['surah'], c['ayah'], ','.join(c['errors']),
                             ','.join(row['flags']), int(row['rejected']),
                             ','.join(row['adjusted']['flags']), int(row['adjusted']['rejected']),
                             round(row['seconds'], 4), round(row['ms'], 2)])
        times = [x['ms'] for x in rows]
        print(mode, 'median ms', round(median(times), 1), 'total seconds', round(sum(times)/1000, 2),
              'peak MiB (upper bound)', round(max(r['rss'] for r in rows)/1024))
        for variant in ('raw', 'adjusted'):
            hits = dict(missing=0, extra=0, changed=0)
            false = rejected = clean_flagged = 0
            for c, row in zip(cases, rows):
                result = row if variant == 'raw' else row[variant]
                remaining = list(c['errors'])
                rejected += result['rejected']
                clean_flagged += int(not remaining and bool(result['flags']))
                for flag in result['flags']:
                    if flag in remaining:
                        remaining.remove(flag)
                        hits[flag.split(':')[0]] += 1
                    else:
                        false += 1
            print(variant, hits, 'detected', sum(hits.values()), 'false alerts', false,
                  'clean flagged', clean_flagged, 'rejected', rejected)
