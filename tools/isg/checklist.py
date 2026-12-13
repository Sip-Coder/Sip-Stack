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
import io,base64
for i,name,url in [[2,"Isabella Lusitana imperatrix regina Hispaniarum et Indiarum uxor Caroli V Mater Philippi II.jpg","https://upload.wikimedia.org/wikipedia/commons/b/b6/Isabella_Lusitana_imperatrix_regina_Hispaniarum_et_Indiarum_uxor_Caroli_V_Mater_Philippi_II.jpg"],[4,"Francesco Bartolozzi after Federico Zuccaro, Mary, Queen of Scots, published 1779, NGA 39744.jpg","https://upload.wikimedia.org/wikipedia/commons/2/22/Francesco_Bartolozzi_after_Federico_Zuccaro%2C_Mary%2C_Queen_of_Scots%2C_published_1779%2C_NGA_39744.jpg"],[0,"Jean-Auguste-Dominique Ingres - Luigi Cherubini - Google Art Project.jpg","https://upload.wikimedia.org/wikipedia/commons/6/61/Jean-Auguste-Dominique_Ingres_-_Luigi_Cherubini_-_Google_Art_Project.jpg"],[8,"Millet - The Spinner, 1944.87.jpg","https://upload.wikimedia.org/wikipedia/commons/8/83/Millet_-_The_Spinner%2C_1944.87.jpg"],[10,"Francesco Bartolozzi - Hercules, Deianeira and Nessus - B1977.14.19759 - Yale Center for British Art.jpg","https://upload.wikimedia.org/wikipedia/commons/9/9c/Francesco_Bartolozzi_-_Hercules%2C_Deianeira_and_Nessus_-_B1977.14.19759_-_Yale_Center_for_British_Art.jpg"],[12,"Mary, Queen of Scots Under Confinement Met DP890207.jpg","https://upload.wikimedia.org/wikipedia/commons/6/6b/Mary%2C_Queen_of_Scots_Under_Confinement_Met_DP890207.jpg"],[5,"The Flight of Mary Queen of Scots to England Met DP890177.jpg","https://upload.wikimedia.org/wikipedia/commons/d/d2/The_Flight_of_Mary_Queen_of_Scots_to_England_Met_DP890177.jpg"]]:
    try:
        item=api(prop='revisions',titles='File:'+name,rvprop='content',rvslots='main')['pages']
        src=list(item.values())[0]['revisions'][0]['slots']['main']['*']
        show('Reference',[i,src[:1240]])
        if i in [12,5]:continue
        with Image.open(io.BytesIO(fetch(url))) as im:
            show('File',[i,im.size])
            image=im.convert('RGB')
            for kind,dim in [('Detail',1340),('Texture',254)]:
                a=image.copy()
                a.thumbnail((dim,dim),Image.Resampling.LANCZOS)
                f=io.BytesIO()
                a.save(f,format='WEBP',method=6,quality=85 if kind=='Detail' else 86)
                out=base64.b64encode(f.getvalue()).decode()
                for n in range(0,len(out),5100):show(kind,[i,*a.size,out[n:n+5100]])
    except Exception as e:show('Miss',[i,str(e)[:140]])
