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

from PIL import Image
from io import BytesIO
def outlines():
    url='/sites/default/files/2025-10/ISGM_Map_English%209.30.26.pdf'
    doc=pdf.open(stream=fetch(url),filetype='pdf')
    for j,p in enumerate(doc):
        lines=[]
        for b in p.get_text('dict',flags=0)['blocks']:
            for l in b.get('lines',[]):
                lines.append([round(l['bbox'][0]),round(l['bbox'][1]),''.join(s['text'] for s in l['spans'])[:75]])
        show('Plan',[j,list(p.rect),lines[:380]])
        boxes=[]
        for d in p.get_drawings():
            x,y,x2,y2=map(lambda a:round(a,1),d['rect'])
            if max(x2-x,y2-y)<18: continue
            boxes.append([x,y,x2,y2, [round(255*v) for v in (d['fill'] or [])],len(d['items'])])
        show('Dimensions',[j,boxes[:430]])
try:outlines()
except Exception as e: print('Unavailable pdf',str(e))
for path in ["/experience/rooms/blue-room","/experience/rooms/chapel","/experience/rooms/chinese-loggia","/experience/rooms/courtyard","/experience/rooms/dutch-room","/experience/rooms/early-italian-room","/experience/rooms/east-north-and-west-cloister","/experience/rooms/gothic-room","/experience/rooms/little-salon","/experience/rooms/long-gallery","/experience/rooms/macknight-room","/experience/rooms/main-entrance-passage-and-lobby","/experience/rooms/raphael-room","/experience/rooms/second-floor-passage","/experience/rooms/second-floor-stairhall-and-stairway","/experience/rooms/short-gallery","/experience/rooms/spanish-chapel","/experience/rooms/spanish-cloister","/experience/rooms/tapestry-room","/experience/rooms/third-floor-passage","/experience/rooms/third-floor-stairhall-and-stairway","/experience/rooms/titian-room","/experience/rooms/vatichino","/experience/rooms/veronese-room","/experience/rooms/worthington-street-lobby","/experience/rooms/yellow-room"]:
    try:
        doc=BeautifulSoup(fetch(path),'html.parser')
        m=doc.find('main') or doc
        for n in m.select('script,style,audio,video,nav,button'):n.decompose()
        facts=' '.join(m.stripped_strings)
        near=[a.get('href') for a in m.select('a[href*="/experience/rooms/"]')]
        pics=[p.get('alt','') for p in m.select('img')][:15]
        show('Space',[path,near,pics,re.findall(r"[^.!?]{0,100}(?:architec|room was|access|door|wood|gilt|colors|ceiling|gallery was|fireplace|lantern|column|north wall|stone|clock|built|window|chapel|stair|vault|wall|fabric|leather|light|room is|floor|around|passage|tile|Diana)[^.!?]{0,110}",facts,re.I)[:9]])
    except Exception as e: print('Unavailable',path,str(e))
