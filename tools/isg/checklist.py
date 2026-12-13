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


queries=["\"Thomas Whittemore\" Sargent","\"Cherubini\" Ingres","Twachtman \"Lagoon\"","\"William James\" \"Henry James\" portrait oil","\"Isabella\" \"de jode\" Titian","\"King John\" \"Vertue\"","\"William Ward\" \"Mary\" Fulton","\"Bartolozzi\" \"Mary\" \"Westall\"","\"Bartolozzi\" \"Mary\" Queen Scots","\"Flax Spinner\" Millet etching","\"La Fileuse\" Millet etching","\"The Spinner\" Millet etching","\"Ragioni di Stato\"","\"David Edwin\" Washington engraving","\"Bartolozzi\" Nessus","\"Margaret Butts\" Bartolozzi","\"Three captives\" Rubens Mantegna","\"Whistler\" \"Violet note\"","\"Whistler\" \"Lapis Lazuli\"","\"A Little Girl\" Macknight","\"Dennis Miller Bunker\" Moonrise","\"Mower\" \"The Meet\" pastel","\"Poppies\" \"Appleton Brown\"","\"Kronberg\" \"Dressing\"","\"Hunt\" \"William Amory Gardner\"","\"Mary Queen of Scots\" confinement print","\"A Lady With a Rose\" Besnard","\"James\" Sargent portrait Alexander 1922"]
for i,q in enumerate(queries):
    try:
        t=api(list='search',srsearch=q,srnamespace=6,srlimit=45,srprop='')['search']
        for v in t:show('Reference',[i,v['title'][5:]])
    except Exception as e:show('Miss',[i,str(e)])
