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

need=[[2,"The Virgin and Child Enthroned","Giovanni di Francia - The Virgin and Child Enthroned - P12w20 - Isabella Stewart Gardner Museum.jpg","6.h.10781"],[67,"The Chariot of Venus","François Boucher - The Chariot of Venus - Isabella Stewart Gardner museum.jpg","8.h.10725"],[85,"Musicians","Giorgio Vasari - Musicians - P22e1 - Isabella Stewart Gardner Museum.jpg","14.h.10754"],[93,"Procession of Pope Sylvester I","Sedia-rafael.jpg","15.h.10777"]]
for j,title,name,k in need:
    try:
        data=next(iter(api(prop='imageinfo',titles='File:'+name,iiprop='url|extmetadata',iiurlwidth=960)['pages'].values()))['imageinfo'][0]
        meta=data.get('extmetadata',{})
        license=meta.get('LicenseShortName',{}).get('value','')
        show('File',[j,name,license,meta.get('ImageDescription',{}).get('value','')[:230],meta.get('Artist',{}).get('value','')[:130]])
        if not ('public domain' in license.lower() or license.lower().startswith(('pd-','cc0'))): continue
        im=Image.open(io.BytesIO(fetch(data['url']))).convert('RGB')
        preview('public'+str(j),im,310)
        im.thumbnail((890,890),Image.Resampling.LANCZOS)
        f=io.BytesIO();im.save(f,format='WEBP',quality=86)
        s=base64.b64encode(f.getvalue()).decode()
        for i in range(0,len(s),4900):show('Pixels',[k,im.width,im.height,s[i:i+4900]])
    except Exception as e:show('Miss',[name,str(e)])
for i,path in enumerate(rooms):
    try:
        d=doc(path)
        a=d.select('a[href*="/modals/art-object/"]')
        for e in a:
            img=e.select_one("img")
            if img: show("Photo",[e['href'],img['src']])
        if i==6:show("Node",str(a[0].parent)[:580])
    except Exception as e:show("Miss",[path,str(e)])
