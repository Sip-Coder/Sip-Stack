import json, re, time, urllib.request, urllib.robotparser
from urllib.parse import urljoin,urlsplit
from bs4 import BeautifulSoup
import urllib.parse,html,xml.etree.ElementTree as ET
ROOT = 'https://www.gardnermuseum.org'
UA = 'SipStackISG/1.0 (+https://github.com/Sip-Coder/Sip-Stack)'
def read(url):
    req = urllib.request.Request(url, headers={'User-Agent':UA})
    with urllib.request.urlopen(req, timeout=16) as res:
        if url.endswith('/robots.txt'):return res.read(35000000)
        with Image.open(res) as im:
            return [im.size,im.format,res.headers.get('access-control-allow-origin'),res.headers.get('cross-origin-resource-policy'),res.headers.get('content-length')]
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
for k,href in {"10755":"https://www.gardnermuseum.org/sites/default/files/images/art/007486.jpg","10768":"https://www.gardnermuseum.org/sites/default/files/images/art/P25n2_001.jpg","10817":"https://www.gardnermuseum.org/sites/default/files/images/art/20/04/104272.jpg","10841":"https://www.gardnermuseum.org/sites/default/files/images/art/108089.jpg","10842":"https://www.gardnermuseum.org/sites/default/files/images/art/107542.jpg","10844":"https://www.gardnermuseum.org/sites/default/files/images/art/015543.jpg","10850":"https://www.gardnermuseum.org/sites/default/files/images/art/106181.jpg","10851":"https://www.gardnermuseum.org/sites/default/files/images/art/104819.jpg","10876":"https://www.gardnermuseum.org/sites/default/files/images/art/014838.jpg","10892":"https://www.gardnermuseum.org/sites/default/files/images/art/008956.jpg","10897":"https://www.gardnermuseum.org/sites/default/files/images/art/009434.jpg","10930":"https://www.gardnermuseum.org/sites/default/files/images/art/007512.jpg","10948":"https://www.gardnermuseum.org/sites/default/files/images/art/106240.jpg","10960":"https://www.gardnermuseum.org/sites/default/files/images/art/012192.jpg","10961":"https://www.gardnermuseum.org/sites/default/files/images/art/012039.jpg","10962":"https://www.gardnermuseum.org/sites/default/files/images/art/012038.jpg","11655":"https://www.gardnermuseum.org/sites/default/files/images/art/19/08/P22e2_c1_001.jpg","11833":"https://www.gardnermuseum.org/sites/default/files/images/art/19/08/P20e2_c1_001.jpg","11862":"https://www.gardnermuseum.org/sites/default/files/images/art/19/08/P29w5_001.JPG","11918":"https://www.gardnermuseum.org/sites/default/files/images/art/015557.jpg","12492":"https://www.gardnermuseum.org/sites/default/files/images/art/104833.jpg"}.items():
    try:show('Reference',[k,fetch(href)])
    except Exception as e:show('Miss',[k,str(e)[:100]])
