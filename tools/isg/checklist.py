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
for path in ['/experience/collection','/isgm_rooms/modals/room/54/guide/nojs','/sitemap.xml','/experience/rooms/long-gallery']:
    try:
        if 'xml' in path:
            paths=[i.text for i in ET.fromstring(fetch(path)).iter() if i.tag.endswith('loc')]
            show('Index',[len(paths),paths[:2],sum('/collection/' in p for p in paths)])
            for p in paths:
                if re.search('martyrdom|neri-di-bicci|open-access|reproduction|/terms|copyright|/sitemap|access-and-use|licensing',p,re.I):show('Selected',p)
        else:
            refs=page(path)
            if path.endswith('collection'):
                for v in refs:
                    if re.search('terms|reproduction|open-access|rights',v):page(v)
            if path.endswith('long-gallery'):
                for v in refs:
                    if re.search('/collection/[a-z0-9_-]+',v):
                        doc=BeautifulSoup(fetch(v),'html.parser')
                        show('Object',[v,links(doc)[:12],[i.get('src','') for i in doc.find_all('img')][:8],[' '.join(i.stripped_strings)[:340] for i in doc.select('main p, main li, main div') if i.string and re.search('copyright|permission|public domain|download|license',i.string,re.I)][:4]])
                        break
    except Exception as e:show('Miss',[str(e),path])
import urllib.parse as url
for cat in ['Paintings in the Isabella Stewart Gardner Museum','Isabella Stewart Gardner Museum','Paintings in the Isabella Stewart Gardner Museum by room','Long Gallery of the Isabella Stewart Gardner Museum']:
    try:
        target='https://commons.wikimedia.org/w/api.php?'+url.urlencode(dict(action='query',list='categorymembers',cmtitle='Category:'+cat,cmlimit=500,format='json'))
        data=json.loads(read(target))
        items=[i['title'] for i in data['query']['categorymembers']]
        show('Count',[cat,len(items)])
        for i in items:show('File',i)
        time.sleep(2)
    except Exception as e:show('Miss',[str(e),cat])
