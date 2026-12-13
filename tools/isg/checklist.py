import json, re, time, urllib.request, urllib.robotparser
from urllib.parse import urljoin,urlsplit
from bs4 import BeautifulSoup
import urllib.parse,html,xml.etree.ElementTree as ET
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

def api(**args):
    time.sleep(1.1)
    params=urllib.parse.urlencode(dict(format='json',action='query',**args))
    return json.loads(read('https://commons.wikimedia.org/w/api.php?'+params))['query']

from PIL import Image
import base64,io
def preview(key,im,dim=1150):
    im=im.convert('RGB')
    show('Reference',[key,im.size])
    im.thumbnail((dim,dim),Image.Resampling.LANCZOS)
    f=io.BytesIO()
    im.save(f,format="JPEG",quality=92)
    text=base64.b64encode(f.getvalue()).decode()
    for i in range(0,len(text),4900):print('Preview',key,text[i:i+4900])
rooms=["/experience/rooms/blue-room","/experience/rooms/chapel","/experience/rooms/chinese-loggia","/experience/rooms/courtyard","/experience/rooms/dutch-room","/experience/rooms/early-italian-room","/experience/rooms/east-north-and-west-cloister","/experience/rooms/gothic-room","/experience/rooms/little-salon","/experience/rooms/long-gallery","/experience/rooms/macknight-room","/experience/rooms/main-entrance-passage-and-lobby","/experience/rooms/raphael-room","/experience/rooms/second-floor-passage","/experience/rooms/second-floor-stairhall-and-stairway","/experience/rooms/short-gallery","/experience/rooms/spanish-chapel","/experience/rooms/spanish-cloister","/experience/rooms/tapestry-room","/experience/rooms/third-floor-passage","/experience/rooms/third-floor-stairhall-and-stairway","/experience/rooms/titian-room","/experience/rooms/vatichino","/experience/rooms/veronese-room","/experience/rooms/worthington-street-lobby","/experience/rooms/yellow-room"]
def doc(path):
    return BeautifulSoup(fetch(path),'html.parser')
def clean(n):
    return ' '.join(' '.join(n.stripped_strings).split()) if n else ''
def art(i,path):
    d=doc(path)
    a=d.select_one('.art-object__wrap') or d
    srcs=[m.get('src') for m in a.select('img') if m.get('src')]
    refs=[e.get('href') for e in a.select('a[href*="/experience/collection/"]')]
    label=[clean(k) for k in a.select('h1,h2,h3,h4,h5,em')]
    parts=[(e.get('class'), clean(e)[:260]) for e in a.select(':scope > div')]
    data=[i,path,refs,srcs,label,parts]
    show("Featured",data)
    if 'Stylobate' in str(label) or 'Stylobate Lion' in clean(a):
        show('Lion',str(a)[:1900])
        if srcs:
            try:preview('Lion'+str(i),Image.open(io.BytesIO(fetch(srcs[0]))),1130)
            except Exception as e:show("Miss",[srcs[0],str(e)])
try:
    listing=doc('/experience/rooms')
    show('List',sorted(set(urlsplit(e['href']).path for e in listing.select('a[href*="/experience/rooms/"]'))))
except Exception as e: show("Miss",str(e))
for i in [6,3,10]+[i for i in range(len(rooms)) if i not in [6,3,10]]:
    try:
        d=doc(rooms[i])
        links=list(dict.fromkeys(e['href'] for e in d.select('a[href*="/modals/art-object/"]')))
        direct=list(dict.fromkeys(e['href'] for e in d.select('a[href*="/experience/collection/"]')))
        show("Gallery",[i,len(links),direct,links])
        for url in links:
            try:art(i,url)
            except Exception as exc:show("Miss",[i,url,str(exc)])
    except Exception as e:show("Miss",[i,str(e)])
