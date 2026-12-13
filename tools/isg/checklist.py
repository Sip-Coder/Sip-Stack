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

def links(doc):
    return sorted({a['href'] for a in doc.select('a[href]') if re.search(r'/art/|/collection|license|terms|copyright|rights|reproduction|image-|open-access',a['href'],re.I)})
def page(path):
    doc=BeautifulSoup(fetch(path),'html.parser')
    ref=links(doc)
    show('Page',[path,ref[:28],len(ref)])
    if 'guide/nojs' in path: show('Entry',str(doc.find('h4').parent)[:780])
    if 'terms' in path or 'rights' in path or 'reproduction' in path or 'open-access' in path:
        for g in doc.select('main p, main li'):
            if re.search('permission|public domain|reuse|image|license|commercial',g.get_text(),re.I):
                show('Terms',' '.join(g.stripped_strings)[:650])
    return ref

def api(**args):
    time.sleep(1.1)
    params=urllib.parse.urlencode(dict(format='json',action='query',**args))
    return json.loads(read('https://commons.wikimedia.org/w/api.php?'+params))['query']
def commons():
    q='''SELECT DISTINCT ?item ?itemLabel ?acc ?img ?src ?candidate WHERE { ?item wdt:P195 wd:Q49135; wdt:P217 ?acc. OPTIONAL {?item wdt:P18 ?img} OPTIONAL {?item wdt:P973 ?src} OPTIONAL {?item wdt:P4765 ?candidate} SERVICE wikibase:label { bd:serviceParam wikibase:language "en". } }'''
    try:
        dat=json.loads(read('https://query.wikidata.org/sparql?'+urllib.parse.urlencode(dict(query=q,format='json'))))
        for r in dat['results']['bindings']:show('Item',[urllib.parse.unquote(r.get(i,{}).get('value','')).replace('http://commons.wikimedia.org/wiki/Special:FilePath/','') for i in ['itemLabel','acc','img','src','candidate']])
    except Exception as e:show('Miss',['wikidata',str(e)])
    for needle in ['intitle:"Isabella Stewart Gardner Museum" filetype:bitmap','intitle:"Isabella Stewart Gardner Museum" intitle:P27','"Isabella Stewart Gardner" "adoration"','"Isabella Stewart Gardner" "Luini"']:
        try:
            for o in api(list='search',srsearch=needle,srnamespace=6,srlimit=500,srprop='')['search']:show('Found',o['title'][5:])
        except Exception as e:show('Miss',[needle,str(e)])
    for sub in ['Collections of the Isabella Stewart Gardner Museum','Paintings in the Isabella Stewart Gardner Museum by genre','Paintings in the Isabella Stewart Gardner Museum by artist','Watercolours in the Isabella Stewart Gardner Museum','Drawings in the Isabella Stewart Gardner Museum']:
        try:
            for o in api(list='categorymembers',cmtitle='Category:'+sub,cmlimit=500)['categorymembers']:show('Found',o['title'])
        except Exception as e:show('Miss',[sub,str(e)])

for path in ['/organization/rights-reproductions','/organization/terms-use']:
    try: page(path)
    except Exception as e:show('Miss',[path,str(e)])
commons()
for n in range(1,11):
    try:
        paths=[i.text for i in ET.fromstring(fetch('/sitemap.xml?page='+str(n))).iter() if i.tag.endswith('loc')]
        show("Idx",[n,len(paths),paths[0],paths[-1]])
        for u in paths:
            if '/experience/collection/' in u and re.search('adoration|martyrdom|procura|luini|virgin-child|jerome-mary|kings|sargent|mac.?knight',u,re.I):show('Art',u)
    except Exception as e:show('Miss',[n,str(e)])