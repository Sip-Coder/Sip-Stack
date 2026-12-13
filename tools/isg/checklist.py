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

url='/experience/collection/11491'
doc=BeautifulSoup(fetch(url),'html.parser')
show("Record",doc.title.get_text(strip=True))
for tag in doc(['nav','footer','style','script','svg','noscript','header']):tag.decompose()
show("Info",' '.join(doc.stripped_strings)[:3800])
links=[]
for el in doc.select('[style],img,[href], source,meta,[data-src], [data-image], [data-zoom]'):
 t=str(el)[:900]
 if re.search(r'images/art|images/collection|\.jpg|\.png|download|\.tiff|\.webp|iiif',t,re.I):
  show('Src',t[:500])
  for src in re.findall(r'''(?:https://www.gardnermuseum.org)?/sites/default/files/[^'"? \(\)]+?\.jpg''',t):
   if 'images/art/' in src:
    img='/sites/default/files/'+src[src.index('images/art/'):]
    if img not in links:links.append(img)
for i,src in enumerate(links[:3]):
 try:
    show("File",src)
    im=Image.open(io.BytesIO(fetch(src)))
    preview('gardner'+str(i),im,1540)
 except Exception as e: show('Miss',str(e))
