import json, re, time, urllib.request, urllib.robotparser
from urllib.parse import urljoin,urlsplit
from bs4 import BeautifulSoup
import pymupdf as pdf
ROOT = 'https://www.gardnermuseum.org'
UA = 'SipStackISG/1.0 (+https://github.com/Sip-Coder/Sip-Stack)'
def read(url):
    req = urllib.request.Request(url, headers={'User-Agent':UA})
    with urllib.request.urlopen(req, timeout=16) as res:
        return res.read(35000000)
policies={}
def fetch(url):
    url=urljoin(ROOT,url)
    base=urljoin(url,'/robots.txt')
    if base not in policies:
        try:
            rules=urllib.robotparser.RobotFileParser()
            rules.parse(read(base).decode().splitlines())
            policies[base]=rules
        except urllib.error.HTTPError as e:
            if e.code!=404: raise
            policies[base]=None
    if policies[base] and not policies[base].can_fetch(UA,url):
        raise ValueError('Source policy')
    time.sleep(1.3)
    return read(url)
def show(name,obj):
    print(name,json.dumps(obj,ensure_ascii=False,separators=(',',':')),flush=True)
def labels(path):
    doc=pdf.open(stream=fetch(path),filetype='pdf')
    for i,p in enumerate(doc):
        a=p.get_text('words')
        show('Labels',[path,i,round(p.rect.width),round(p.rect.height),[[round(w[0]),round(w[1]),w[4]] for w in a[:950]]])
def study(path):
    try:
        doc=BeautifulSoup(fetch(path),'html.parser')
        refs=sorted({a['href'] for a in doc.select('a[href]') if re.search(r'architecture|construction|mann?ship|diana|courtyard|[Mm]ap|floor|building|piano|\.pdf',a['href'],re.I)})
        for n in doc.select('nav,script,header,footer,style,form'): n.decompose()
        title=doc.title.get_text(' ',strip=True) if doc.title else ''
        text=' '.join(doc.stripped_strings)
        facts=re.findall(r"[^.!?]{0,140}(?:Diana|architect|hanging|arcade|city|pavilion|Fern|gardeners|ceiling|Manship|marble|balcony|tapestry|staircase|fresco|corbels|plaster|twelve|cloister|window|plants|palm|[0-9]{1,2} feet|gallery|courtyard|\\S+\\.pdf)[^.!?]{0,120}",text,re.I)
        show('Page',[path,title,refs[:60],facts[:22]])
    except Exception as e: print('Unavailable',path,str(e))

for name in ['/visit','/visit/know-before-you-go','/experience/rooms','/experience/rooms/macknight-room','/experience/rooms/courtyard','/experience/courtyard/nasturtiums','/about/building-isabellas-museum','/experience/architecture','https://www.rpbw.com/project/isabella-stewart-gardner-museum']:
    study(name)
guide=BeautifulSoup(fetch('/isgm_rooms/modals/room/55/guide/nojs'),'html.parser')
d=next(x for x in guide.select('h4') if 'Diana' in x.get_text())
show("Bronze",[str(d.parent)[:1300],str(d.find_next_sibling("p"))[:400]])
for name in ['/visit','/experience/rooms','/experience/collection?search=Diana','/sitemap.xml']:
    try:
        data=fetch(name).decode()
        if name.endswith('xml'):
            show('Site',re.findall(r'<loc>([^<]*(?:diana|building|architecture|visit|map|museum-plan|piano|manship)[^<]*)</loc>',data,re.I)[:80])
            continue
        doc=BeautifulSoup(data,'html.parser')
        show("Index",[name,sorted({a.get('href','') for a in doc.select('a') if re.search(r'diana|plan|visit|tour|guide|map|architect|museum|PDF|download|accessibility',str(a.get('href','')),re.I)})[:120]])
        if name=='/visit':
            show("Nav",[(a.get('href'),a.get_text(strip=True)[:50]) for a in doc.select('main a')][:90])
    except Exception as e: print('Unavailable',name,str(e))
