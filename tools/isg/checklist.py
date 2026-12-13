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


# Museum holdings, including labels, inventories and published image references.
query="""SELECT ?q ?inv ?qLabel ?art ?artLabel ?pic ?url ?reference ?download WHERE {
 ?q wdt:P195 wd:Q49135.
 OPTIONAL {?q wdt:P217 ?inv}
 OPTIONAL {?q wdt:P170 ?art}
 OPTIONAL {?q wdt:P18 ?pic}
 OPTIONAL {?q wdt:P973 ?url}
 OPTIONAL {?q wdt:P854 ?reference}
 OPTIONAL {?q wdt:P4765 ?download}
 SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} LIMIT 10000"""
def wd(q):
    url='https://query.wikidata.org/sparql?'+urllib.parse.urlencode({'format':'json','query':q})
    time.sleep(1.1)
    r=urllib.request.Request(url,headers={'User-Agent':UA,'Accept':'application/sparql-results+json'})
    with urllib.request.urlopen(r,timeout=85) as res: data=json.load(res)
    for v in data['results']['bindings']:
        yield {k:urllib.parse.unquote(obj['value']).removeprefix('http://www.wikidata.org/entity/').removeprefix('http://commons.wikimedia.org/wiki/Special:FilePath/').removeprefix('https://www.gardnermuseum.org/experience/collection/') for k,obj in v.items()}
try:
    for x in wd(query):show('Reference',[x])
except Exception as e:show('Miss',['Data',str(e)[:120]])
