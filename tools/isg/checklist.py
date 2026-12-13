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
import urllib.parse
try:
    query='SELECT DISTINCT ?item ?itemLabel ?id ?file WHERE {?item wdt:P195 wd:Q49135; wdt:P18 ?file; wdt:P217 ?id . FILTER(STRSTARTS(STR(?id),"P")) SERVICE wikibase:label {bd:serviceParam wikibase:language "en".}} LIMIT 900'
    q='https://query.wikidata.org/sparql?format=json&query='+urllib.parse.quote(query)
    for row in json.loads(read(q))['results']['bindings']:
        show('ArtworkSource',[row[k]['value'].split('/')[-1] for k in ('item','id','file','itemLabel')])
except Exception as e: print('Unavailable',str(e))
for i,link in enumerate(["https://www.gardnermuseum.org/isgm_rooms/modals/room/44/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/45/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/46/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/49/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/50/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/52/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/53/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/54/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/55/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/56/guide/nojs","","","https://www.gardnermuseum.org/isgm_rooms/modals/room/58/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/14/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/59/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/60/guide/nojs","","","https://www.gardnermuseum.org/isgm_rooms/modals/room/62/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/64/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/66/guide/nojs"]):
    if not link: continue
    try:
        doc=BeautifulSoup(fetch(link),'html.parser')
        walls=[p['src'] for p in doc.select('main img[src]')]
        show('Reference',[i,walls])
        if i==10:
            # Examine contrast at the console table on the Macknight west elevation.
            img=Image.open(BytesIO(fetch(walls[-1]))).convert('L')
            img.thumbnail((194,78))
            for y in range(img.height):
                show('Elevation',''.join('W@%+;:.  '[int(img.getpixel((x,y))/29)] for x in range(img.width)))
    except Exception as e:print('Unavailable',link,str(e))
