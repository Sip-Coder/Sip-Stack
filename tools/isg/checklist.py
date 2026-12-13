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

from urllib.parse import urlparse
for k,path in [["13.h.11833","/isgm-rooms/modals/art-object/751/nojs"],["14.h.11655","/isgm-rooms/modals/art-object/53046/nojs"],["15.h.12418","/isgm-rooms/modals/art-object/492/nojs"],["15.h.10773","/isgm-rooms/modals/art-object/1319/nojs"],["18.h.13425","/isgm-rooms/modals/art-object/1433/nojs"],["18.h.13426","/isgm-rooms/modals/art-object/1434/nojs"],["19.h.11862","/isgm-rooms/modals/art-object/740/nojs"]]:
    try:
        dom=doc(path)
        parent=dom.select_one('.art-object__wrap') or dom
        show('Reference',[k,clean(parent)[:1140], [i.get('src') for i in parent.select('img')][:2]])
    except Exception as e:show('Miss',[k,str(e)])
wall={"0":["/sites/default/files/2020-07/Blue_North_v2.jpg","/sites/default/files/2020-07/Blue_East_v2.jpg","/sites/default/files/2020-07/Blue_South_v2.jpg","/sites/default/files/2020-07/Blue_West_v2.jpg"],"1":["/sites/default/files/2020-07/LongGallery_South_v2.jpg"],"2":["/sites/default/files/2020-07/ChineseLoggia_v2.jpg"],"4":["/sites/default/files/2020-06/Dutch_North_0.jpg","/sites/default/files/2020-07/Dutch_East_v2.jpg","/sites/default/files/2020-06/Dutch_South.jpg","/sites/default/files/2020-07/Dutch_West_v2.jpg"],"5":["/sites/default/files/2020-07/EarlyItalian_North_v2.jpg","/sites/default/files/2020-06/EarlyItalian_East.jpg","/sites/default/files/2020-07/EarlyItalian_South_v2.jpg","/sites/default/files/2020-07/EarlyItalian_West_v2.jpg"],"7":["/sites/default/files/2020-07/Gothic_North_v2.jpg","/sites/default/files/2020-07/Gothic_East_v2.jpg","/sites/default/files/2020-07/Gothic_South_v2.jpg","/sites/default/files/2020-07/Gothic_West_v2.jpg"],"8":["/sites/default/files/2020-07/LittleSalon_West_North_v2.jpg","/sites/default/files/2020-07/LittleSalon_East_South_v2.jpg"],"9":["/sites/default/files/2020-07/LongGallery_North.jpg","/sites/default/files/2020-07/LongGallery_East_Left_v2.jpg","/sites/default/files/2020-07/LongGallery_East_Right_v2.jpg","/sites/default/files/2020-07/LongGallery_West_Left_v2.jpg","/sites/default/files/2020-07/LongGallery_West_Right_v2.jpg"],"10":["/sites/default/files/2020-07/Macknight_North_v2.jpg","/sites/default/files/2020-07/Macknight_East_v2.jpg","/sites/default/files/2020-07/Macknight_South_v2.jpg","/sites/default/files/2020-07/Macknight_West_v2.jpg"],"12":["/sites/default/files/2020-07/Raphael_North_v2.jpg","/sites/default/files/2020-07/Raphael_East_v2.jpg","/sites/default/files/2020-06/Raphael_South.jpg","/sites/default/files/2020-07/Raphael_West_v2.jpg"],"15":["/sites/default/files/2020-06/ShortGallery_North.jpg","/sites/default/files/2020-07/ShortGallery_South_v2.jpg"],"16":["/sites/default/files/2020-07/SpanishChapel_v2.jpg"],"17":["/sites/default/files/2020-06/SpanishCloister.jpg"],"18":["/sites/default/files/2020-07/Tapestry_North_v2.jpg","/sites/default/files/2020-06/Tapestry_East.jpg","/sites/default/files/2020-06/Tapestry_South.jpg","/sites/default/files/2020-07/Tapestry_West_v2.jpg"],"21":["/sites/default/files/2020-07/Titian_North.jpg","/sites/default/files/2020-07/Titian_East_v2.jpg","/sites/default/files/2020-07/Titian_South_v2.jpg","/sites/default/files/2020-07/Titian_West_v2.jpg"],"23":["/sites/default/files/2020-06/Veronese_North.jpg","/sites/default/files/2020-07/Veronese_East_v2.jpg","/sites/default/files/2020-07/Veronese_South_v2.jpg","/sites/default/files/2020-07/Veronese_West_v2.jpg"],"25":["/sites/default/files/2020-07/Yellow_North_East_v2.jpg","/sites/default/files/2020-06/Yellow_South_West.jpg"]}
for i,paths in wall.items():
    for n,path in enumerate(paths):
        if not path:continue
        try:
            with Image.open(io.BytesIO(fetch(path))) as im:show('File',[i,n,im.size,im.format])
        except Exception as e:show("Miss",[i,n,str(e)])
