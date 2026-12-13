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

from hashlib import md5
def prepare(works,small=180,full=500):
    byName={title:k for k,title in works.items()}
    accepted={}
    names=list(byName.keys())
    for i in range(0,len(names),20):
        try:
            page=api(prop='imageinfo',titles='|'.join('File:'+name for name in names[i:i+20]),iiprop='url|extmetadata|size|sha1',iiurlwidth=full,iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|Credit|ImageDescription|Copyrighted|Attribution|ObjectName')['pages']
            for e in page.values():
                name=e['title'][5:]
                if not e.get('imageinfo') or name not in byName:show('Miss',[name,"no entry"]); continue
                d=e['imageinfo'][0];meta=d.get('extmetadata',{})
                c={key:clean(BeautifulSoup(v['value'],'html.parser'))[:350] for key,v in meta.items()}
                k=byName[name]
                show('File',[k,name,d['width'],d['height'],c,d['sha1']])
                license=c.get('LicenseShortName','').lower()
                if ('public domain' in license or license.startswith(('pd-','cc0')) or (license.startswith(('cc by-sa','cc by ')) and c.get('Artist') and c.get('LicenseUrl'))):
                    accepted[k]=(name,d.get('thumburl',d['url']),d['url'])
        except Exception as e:show("Miss",[i,str(e)])
    for k,(name,url,original) in sorted(accepted.items()):
        try:
            time.sleep(1.67)
            try:b=read(url)
            except urllib.error.HTTPError as err:
                if err.code!=404:raise
                time.sleep(2)
                b=read(original)
            im=Image.open(io.BytesIO(b)).convert("RGB")
            for label,dim,quality in [('Detail',full,85),('Texture',small,78)]:
                im.thumbnail((dim,dim),Image.Resampling.LANCZOS)
                dest=io.BytesIO();im.save(dest,format="WEBP",quality=quality)
                payload=base64.b64encode(dest.getvalue()).decode()
                for j in range(0,len(payload),4800):show(label,[k,im.width,im.height,payload[j:j+4800]])
        except Exception as e:show("Miss",[k,str(e)])
prepare({"4.3.3":"Copie de la Vierge au buisson de roses Schongauer.jpg"},250,960)
for name in ["Neroccio di Bartolomeo de' Landi, A Hero of Antiquity, about 1500.jpg","Neroccio di Bartolomeo de' Landi, A Hero of Antiquity (2), about 1500.jpg","Pietro Fragiacomo - A Venetian Lagoon - P11n2 - Isabella Stewart Gardner Museum.jpg","Antonio Mancini - Standard Bearer of the Harvest Festival.jpg","Copie de la Vierge au buisson de roses Schongauer.jpg","Francesco Guardi - View of the Riva degli Schiavoni and the Piazzetta - P25w47 - Isabella Stewart Gardner Museum.jpg","Michelangelo, Study for the Colonna Pietà.jpg","The Little Note in Yellow and Gold (1886) by James McNeill Whistler.jpg","Veronese - Mystic Marriage of Saint Catherine, about 1575, P25w39.jpg"]:
    try:
        data=next(iter(api(prop='revisions',titles='File:'+name,rvprop='content',rvslots='main')['pages'].values()))
        desc=data["revisions"][0]["slots"]["main"]["*"]
        show('Reference',[urllib.parse.quote(name),desc[:1422]])
    except Exception as e:show("Miss",[name,str(e)])

for term in ['"P25w46"','"Torre dell" "Gardner"','"The Little Note" "Gardner"', '"P1s" "Mary Queen" Isabella','"ISGM" "Pirouette"','"Gardner" "Decorating a Shrine" Alexander','"Tapestries in the Isabella Stewart Gardner Museum"', '"Diana" Macknight "Isabella Stewart Gardner"']:
    try:
        for v in api(list='search',srsearch=term,srnamespace=6,srlimit=60,srprop='')['search']:show('Study',v['title'][5:])
    except Exception as e:show('Miss',[term,str(e)])