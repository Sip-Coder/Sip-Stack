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

for path in ['/isgm-rooms/modals/art-object/11491/nojs','/isgm_rooms/modals/room/55/guide/nojs','/isgm_rooms/modals/room/55/audio/nojs']:
 try:
    doc=BeautifulSoup(fetch(path),'html.parser')
    for tag in doc(['nav','footer','style','script','svg','noscript','header']):tag.decompose()
    info=' '.join(doc.stripped_strings)
    show("Info",[path,info[:1250],re.findall('.{0,115}(?:Diana|Manship|11491).{0,500}',info,flags=re.I)])
    for el in doc.select('[href],img,audio,source'):
     t=str(el)[:600]
     if re.search(r'images/art/|11491|Manship|Diana|audio',t,re.I):show('Link',t[:438])
 except Exception as e: show('Miss',str(e))
