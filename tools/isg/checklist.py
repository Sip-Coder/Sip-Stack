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
def look(path):
    doc=BeautifulSoup(fetch(path),'html.parser')
    show("Room",[path,doc.title.text.strip() if doc.title else ''])
    for a in doc.select('img,source,a[href], [data-src], [style]'):
        t=str(a)[:720]
        if re.search(r'macknight|manship|diana|S11w|images/art/|sites/default/files/.*jpg',t,re.I):show('Ref',t[:550])

for path in ['/sites/default/files/images/rooms/hero/art_rooms_MacknightRoom.jpg','/sites/default/files/styles/max_1300x1300/public/images/rooms/hero/art_rooms_MacknightRoom.jpg']:
 try:
    im=Image.open(io.BytesIO(fetch(path)))
    preview('inroom',im,1650)
    break
 except Exception as e:show('Miss',str(e))
for term in ['"Macknight Room" Gardner','"Manship" "Isabella Stewart Gardner"','"Diana" "Manship" "Gardner"']:
 try:
    show('Photos',[m['title'] for m in api(list='search',srnamespace=6,srsearch=term,srlimit=30)['search']])
 except Exception as e:show('Miss',str(e))
try:
    for a in api(list="categorymembers",cmtitle='Category:Diana by Paul Manship',cmlimit=90)['categorymembers']:show('Title',a['title'])
except Exception as e:show('Miss',str(e))
