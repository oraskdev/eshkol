#!/usr/bin/env python3
"""Print each catalogue slug with the date it was first
written in the repository (git blame), used as the sitemap <lastmod> for pages that have no
later revision recorded in src/lib/learning/measurement-revisions.ts.
Usage: python3 scripts/editorial/first-published-dates.py <out-slugs.json>
"""
import subprocess,re,json,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/../..')
files=subprocess.run(['git','ls-files','src/lib/learning','src/lib/editorial','content'],capture_output=True,text=True).stdout.split()
files=[f for f in files if f.endswith(('.json','.ts')) and os.path.getsize(f)<40_000_000]
pat=re.compile(r'''(?:"slug"\s*:\s*"|\bslug:\s*["'])([a-z0-9][a-z0-9-]{2,120})["']''')
dates={}
for f in files:
    txt=open(f,encoding='utf-8',errors='replace').read()
    if not pat.search(txt): continue
    out=subprocess.run(['git','blame','--line-porcelain','-w',f],capture_output=True,text=True).stdout
    t=None
    for line in out.split('\n'):
        if line.startswith('committer-time '): t=int(line.split()[1])
        elif line.startswith('\t'):
            for m in pat.finditer(line):
                s=m.group(1)
                if t and (s not in dates or t<dates[s]): dates[s]=t
print(len(dates),'slugs',file=sys.stderr)
import datetime
json.dump({k:datetime.datetime.fromtimestamp(v, datetime.timezone.utc).strftime('%Y-%m-%d') for k,v in dates.items()},open(sys.argv[1],'w'),sort_keys=True)
