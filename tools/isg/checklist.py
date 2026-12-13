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

for url in ['/isgm_rooms/floor/1/map/modal/nojs','/isgm_rooms/floor/2/map/modal/nojs','/isgm_rooms/floor/3/map/modal/nojs','/isgm_rooms/modals/room/55/guide/nojs','/rooms/55/map/modal/nojs']:
    try:
        soup=BeautifulSoup(fetch(url),'html.parser')
        m=soup.find('main') or soup
        show('Map',[url,[(tag.name,str(tag.attrs)[:340]) for tag in m.select('img, svg, area, g, image, object')[:60]],[(a.get('href'),a.get_text(' ',strip=True)[:55]) for a in m.select('a[href]')[:60]]])
        if url.startswith('/isgm_rooms/floor/'):
            show('Vectors',[url,[(tag.name,str(tag.attrs)[:600]) for tag in m.select('rect,path,polygon,polyline')[:100]]])
        if 'guide' in url or 'floor/1/' in url: show('Layout',[url,str(m)[:2600]])
    except Exception as e: print('Unavailable',url,str(e))
for url in ['/visit/accessibility','/visit/while-youre-here','/experience/courtyard','/about','/experience/rooms/blue-room']:
    study(url)
for j in [1,2,3]:
    try:
        data=fetch('/sitemap.xml?page='+str(j)).decode()
        urls=re.findall(r'<loc>([^<]+)</loc>',data)
        show('Site',[urls[:2],sorted(a for a in urls if re.search('diana|manship|architecture|building|museum-map|piano|construc',a,re.I))[:50]])
    except Exception as e: print('Unavailable',str(e))
