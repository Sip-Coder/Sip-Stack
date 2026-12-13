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
for p in ['/experience/collection/11436',rooms[6],'/isgm-rooms/modals/art-object/911/nojs','/experience/collection/13386','/experience/collection/11261','/experience/collection/11370','/experience/collection/11431']:
    try:
        d=doc(p)
        show("Title",[p,clean(d.title)])
        if 'collection/' in p:
            show("Object",[p, clean(d.select_one('main'))[:2350]])
            show("Rights",[p,[clean(e)[:200] for e in d.select('[class*=rights],[class*=credit],[class*=copyr]')][:5]])
        if 'rooms/' in p:show("Source",[p,[(e.name,e.get('class'),str(e.get('style') or '')[:280]) for e in d.select('[style*=background]')][:9]])
        show('Images',[p,[(e.get('alt'),e.get('src')) for e in d.select('main img')][:16]])
    except Exception as e:show("Miss",[p,str(e)])
for word in ['Stylobate lion','Farnese sarcophagus','Gardner museum carpet','Isabella Stewart Gardner museum tapestries','Gardner museum art Chinese','Gardner museum sculpture Cloister','Gardner Museum - Stone','Isabella Stewart Gardner museum bronze','Gardner museum Medusa mosaic']:
    try:
        for o in api(list='search',srsearch=word,srnamespace=6,srlimit=100,srprop='')['search']:show("Found",o['title'][5:])
    except Exception as e:show('Miss',[word,str(e)])
