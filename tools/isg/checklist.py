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

refs={"13.h.11833":"images/art/24/06/137857_0.jpg?h=b5e0a458","14.h.11655":"images/art/26/08/135223_0.jpg?h=a0221615","15.h.12418":"images/art/23/06/126419.jpg?h=b1c0ab0d","15.h.10773":"images/art/23/06/128483.jpg?h=16f197f3","18.h.13425":"images/art/23/06/P19w53_c9_001.jpg?h=4ac34487","18.h.13426":"images/art/23/06/015559.jpg?h=3e1dca1e","19.h.11862":"images/art/25/04/140511_0.jpg?h=2df4f2c9"}
for i in [13,14,15,18,19]:
    try:
        d=doc(rooms[i])
        for a in d.select('a[href*="/modals/art-object/"]'):
            img=a.select_one('img')
            if not img:continue
            src=img.get('src','')
            key=next((k for k,v in refs.items() if v.split('?')[0] in src),None)
            if not key:continue
            show('Reference',[key,img.get('alt'),img.get('width'),img.get('height'),src,a['href']])
            try:
                with Image.open(io.BytesIO(fetch(src))) as im:
                    show('File',[key,im.size,im.format,im.info.get('copyright')])
            except Exception as e:show("Miss",[key,str(e)])
    except Exception as e: show('Miss',[i,str(e)])
