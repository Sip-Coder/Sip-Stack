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

def wd(query):
    time.sleep(1.5)
    return json.loads(read('https://query.wikidata.org/sparql?'+urllib.parse.urlencode(dict(query=query,format='json'))))['results']['bindings']
for i,q in enumerate([
 'SELECT ?property ?propertyLabel (COUNT(?x) AS ?ct) WHERE { ?x wdt:P195 wd:Q49135 . ?x ?p ?v. ?property wikibase:directClaim ?p ; wikibase:propertyType wikibase:ExternalId. SERVICE wikibase:label {bd:serviceParam wikibase:language "en".} } GROUP BY ?property ?propertyLabel ORDER BY DESC(?ct) LIMIT 45',
 'SELECT DISTINCT ?x ?xLabel ?source ?url ?img ?inv WHERE { ?x wdt:P195 wd:Q49135. OPTIONAL {?x wdt:P217 ?inv}. OPTIONAL {?x wdt:P18 ?img}. OPTIONAL {?x wdt:P973 ?url}. OPTIONAL {?x p:P195/prov:wasDerivedFrom/pr:P854 ?source} SERVICE wikibase:label {bd:serviceParam wikibase:language "en".} } LIMIT 9000'
]):
    try:
        for row in wd(q):
            d={k:urllib.parse.unquote(v['value']).split('Special:FilePath/')[-1] for k,v in row.items()}
            show('WD'+str(i),d)
    except Exception as e:show('Miss',['WD',str(e)])
for url in [rooms[10],'/isgm_rooms/modals/room/55/guide/nojs','/organization/rights-reproductions']:
    try:
        d=doc(url)
        if 'rights-' in url:
            for p in d.select('main p'):
                if re.search('commercial|credit|images|download|license|Creative Commons',clean(p),re.I):show('Terms',clean(p)[:460])
        else:
            a=d.select('a[href]')
            show('Links',[url,len(a),[el['href'] for el in a if re.search(r'object|experience/collection|.jpg|.pdf',el['href'])][:30]])
            sample=d.find(string=lambda x:x and 'Back to Back' in x)
            if sample:show('Markup',str(sample.parent.parent)[:820])
    except Exception as e:show('Miss',[url,str(e)])
targets=['"Isabella Stewart Gardner" "Kronberg"', '"Isabella Stewart Gardner" "Whitman" pastel','"Isabella Stewart Gardner" "Macknight" watercolor', '"Gardner Museum" "Gardner in Venice" Zorn','"Henry James" "Gardner Museum"','"Isabella Stewart Gardner" "Whistler" Note','"Gardner" "Newport Canal"','"Gardner" "A Ballerina"','"Gardner" "A Girl of Nabeul"','"Gardner" "Garden of Poppies"','"Gardner Museum" "Pirouette"','"Gardner" "Decorating a Shrine"','"Gardner Museum" "Harpagos"','"Gardner Museum" "Uji"','"Gardner Museum" "Vinegar Tasters"','"Gardner Museum" "Wild Geese"','"Gardner Museum" "Pietà" Michelangelo','"Isabella Stewart Gardner" "Matisse" drawing','"Isabella Stewart Gardner" "stained glass"','"Gardner Museum" "Margaret Butts"','"Gardner Museum" "Pietro Pisani"','"Gardner Museum" "Clement VII" Missal','"Gardner Museum" screen lacquer','"Gardner Museum" "Mancini" "Little Groom"','"Gardner Museum" "tapestry"','"Isabella Stewart Gardner" drawing','"Isabella Stewart Gardner" watercolor']
seen=set()
for q in targets:
    try:
        for o in api(list='search',srsearch=q,srnamespace=6,srlimit=140,srprop='')['search']:
            if o['title'] not in seen:
                show('Found',o['title'][5:]);seen.add(o['title'])
    except Exception as e:show('Miss',[q,str(e)])
