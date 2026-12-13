import json, re, time, urllib.request, urllib.robotparser
from urllib.parse import urljoin,urlsplit
from bs4 import BeautifulSoup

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

page=BeautifulSoup(fetch('/isgm-rooms/modals/art-object/506/nojs'),'html.parser')
for i in page.select('div.art-object__notes, img[alt], [aria-label]'):
    tx=i.get('alt') or i.get('aria-label') or i.get_text(" ",strip=True)
    if tx and len(tx)>25: show('Reference',tx[:1260])
