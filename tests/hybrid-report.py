"""Summarize paired results; never silently drop rejected or missing clips."""
import csv
from collections import Counter
import json
from pathlib import Path
from statistics import median
import sys

manifest, old, new, target = map(Path, sys.argv[1:])
cases = json.loads(manifest.read_text())
read = lambda path: list(map(json.loads, path.read_text().splitlines()))
results = list(zip(cases,read(old),read(new),strict=True))
with target.open('w',encoding='utf-8-sig',newline='') as stream:
    writer = csv.writer(stream)
    writer.writerow(['المجموعة','العينة','السورة','الآية','الخطأ المضاف بترقيم يبدأ من صفر',
                     'التنبيهات قبل','التنبيهات بعد','حالة المراجعة الثانية','حالة الطلب قبل',
                     'حالة الطلب بعد','الزمن الكلي بعد بالمللي ثانية'])
    for c,a,b in results:
        if not c['file']==a['file']==b['file']:
            raise ValueError('Unexpected file order')
        if b['check']=='unavailable':
            raise ValueError('Incomplete verification')
        writer.writerow(['متأنية' if c.get('slow')=='1' else 'عادية',c['file'],c['surah'],c['ayah'],
                         ','.join(c['errors']),','.join(a['flags']),','.join(b['flags']),b['check'],
                         a['status'],b['status'],b['ms']])
for slow in ['1','0']:
    group=[t for t in results if t[0].get('slow','0')==slow]
    if not group:
        continue
    print('slow',slow,'clips',len(group),'issues',sum(len(t[0]['errors']) for t in group))
    for index in [1,2]:
        correct = Counter()
        false = clean_alerts = rejected = 0
        for t in group:
            c,r=t[0],t[index]
            detected=Counter(r['flags'])
            expected=Counter(c['errors'])
            rejected+=r['status']==422
            false+=(detected-expected).total()
            clean_alerts+=int(not expected and bool(detected))
            for hit in (detected&expected).elements():
                correct[hit.split(':')[0]]+=1
        print(index,dict(correct),'hits',correct.total(),'false',false,'clean flagged',clean_alerts,'rejected',rejected)
    for label in ['skipped','unchanged','revised']:
        times=[x[2]['ms'] for x in group if x[2]['check']==label]
        if times:
            print(label,len(times),min(times),median(times),max(times))
