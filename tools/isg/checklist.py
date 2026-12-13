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

try:
    doc=BeautifulSoup(fetch('/experience/rooms/macknight-room'),'html.parser')
    for form in doc.select('form'):
        show('Form',[form.get('action'),[(el.name,el.get('name'),el.get('value','')[:70]) for el in form.select('input,select,button') if el.get('name') not in ['form_build_id','form_token']]])
        if (form.get('method') or '').lower()=='get' and 'collection' in (form.get('action') or ''):
            inp=form.select_one('input[type="search"],input[type="text"]')
            if inp and inp.get('name'):
                url=form['action']+'?'+urllib.parse.urlencode({inp['name']:'Manship'})
                show("Search",url)
                try:
                    results=BeautifulSoup(fetch(url),'html.parser')
                    show('Results',' '.join(results.stripped_strings)[-1600:])
                    for a in results.select('a[href*="/experience/collection/"]'):
                        if 'Diana' in str(a) or '11491' in str(a):show('Diana',str(a)[:720])
                except Exception as e:show("Miss",str(e))
except Exception as e:show("Miss",str(e))
try:
    doc=BeautifulSoup(fetch('/isgm-rooms/modals/art-object/11491/nojs'),'html.parser')
    show('Modal',[(a.get('href'),a.get_text(strip=True)) for a in doc.select('a[href]') if 'Explore Object' in str(a)])
except Exception as e:show('Miss',str(e))
for page in [1,2,3]:
 try:
    doc=ET.fromstring(fetch('/sitemap.xml?page='+str(page)))
    for item in doc:
        if list(item) and list(item)[0].text.endswith('/collection/11491'):show('Listed',ET.tostring(item).decode()[:480])
 except Exception as e:show('Miss',str(e))
