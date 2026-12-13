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



names=["Jean-Auguste-Dominique Ingres - Luigi Cherubini - Google Art Project.jpg","Portret van Isabella Lusitana, koningin van Spanje Theatrum pontificum, imperatorum, regum, ducum (serietitel), RP-P-1908-1222.jpg","Isabella Lusitana imperatrix regina Hispaniarum et Indiarum uxor Caroli V Mater Philippi II.jpg","Mary, Queen of Scots MET DP847449.jpg","Francesco Bartolozzi after Federico Zuccaro, Mary, Queen of Scots, published 1779, NGA 39744.jpg","The Flight of Mary Queen of Scots to England Met DP890177.jpg","Francesco Bartolozzi - Mary Queen of Scots - B1977.14.19607 - Yale Center for British Art.jpg","Francesco Bartolozzi - Mary Stuart, Queen of Scotland - B1977.14.19596 - Yale Center for British Art.jpg","Millet - The Spinner, 1944.87.jpg","Francesco Bartolozzi - Hercules, Deianeira and Nessus - B1977.14.19746 - Yale Center for British Art.jpg","Francesco Bartolozzi - Hercules, Deianeira and Nessus - B1977.14.19759 - Yale Center for British Art.jpg","The centaur Nessus carrying off Deianeira. Etching with aqua Wellcome V0048213.jpg","Mary, Queen of Scots Under Confinement Met DP890207.jpg"]
def clean(value):
 return ' '.join(BeautifulSoup(str(value),'html.parser').stripped_strings)
pages=api(prop='imageinfo',titles='|'.join('File:'+x for x in names),iiprop='url|size|extmetadata',redirects='1')['pages']
for p in pages.values():
 if 'imageinfo' not in p:continue
 i=p['imageinfo'][0]
 fields={k:clean(v['value'])[:690] for k,v in i['extmetadata'].items() if k in ['Artist','ImageDescription','DateTimeOriginal','LicenseShortName','UsageTerms','Credit','Copyrighted','ObjectName']}
 show('Reference',[p['title'][5:],i['width'],i['height'],fields,i['url']])
