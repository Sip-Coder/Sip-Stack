import json, re, time, urllib.request, urllib.robotparser
from urllib.parse import urljoin,urlsplit
from bs4 import BeautifulSoup
import pymupdf as pdf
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
def labels(path):
    doc=pdf.open(stream=fetch(path),filetype='pdf')
    for i,p in enumerate(doc):
        a=p.get_text('words')
        show('Labels',[path,i,round(p.rect.width),round(p.rect.height),[[round(w[0]),round(w[1]),w[4]] for w in a[:950]]])
def study(path):
    try:
        doc=BeautifulSoup(fetch(path),'html.parser')
        refs=sorted({a['href'] for a in doc.select('a[href]') if re.search(r'architecture|construction|mann?ship|diana|courtyard|[Mm]ap|floor|building|piano|\.pdf',a['href'],re.I)})
        for n in doc.select('nav,script,header,footer,style,form'): n.decompose()
        title=doc.title.get_text(' ',strip=True) if doc.title else ''
        text=' '.join(doc.stripped_strings)
        facts=re.findall(r"[^.!?]{0,140}(?:Diana|architect|hanging|arcade|city|pavilion|Fern|gardeners|ceiling|Manship|marble|balcony|tapestry|staircase|fresco|corbels|plaster|twelve|cloister|window|plants|palm|[0-9]{1,2} feet|gallery|courtyard|\\S+\\.pdf)[^.!?]{0,120}",text,re.I)
        show('Page',[path,title,refs[:60],facts[:22]])
    except Exception as e: print('Unavailable',path,str(e))

try:
    url='/sites/default/files/2025-10/ISGM_Map_English%209.30.26.pdf'
    doc=pdf.open(stream=fetch(url),filetype='pdf')
    for j in [3,4]:
        for d in doc[j].get_drawings():
            if max(d['rect'].height,d['rect'].width)<8 or len(d['items'])>50:continue
            q=[]
            for kind,*values in d['items']:
                if kind=='l':q.append([round(v) for p in values for v in p])
                if kind=='re':q.append([round(v) for v in values[0]])
            if q: show('Line',[j,round(d['width'] or 0,2),q])
except Exception as e:print('Unavailable',str(e))
for link in ['https://www.archdaily.com/207688/isabella-stewart-gardner-museum-renzo-piano-building-workshop','https://www.rpbw.com/project/isabella-stewart-gardner-museum','https://www.fondazionerenzopiano.org/en/project/isabella-stewart-gardner-museum/','https://www.gardnermuseum.org/visit/while-youre-here','https://www.gardnermuseum.org/experience/courtyard/nasturtiums','https://www.gardnermuseum.org/about/building-isabellas-museum']:
    try:
        html=fetch(link).decode()
        s=BeautifulSoup(html,'html.parser')
        show('Detail',[link,s.title.get_text(strip=True),[a.get('alt') for a in s.select('img[alt]')][:25],re.findall(r"[^.<>]{0,80}(?:project|elevation|section|drawings|plan|window|tower|fern|balcon|feet long|flowers|chimney|tiers|dimensions|high|columns|roofs|palms|clivia)[^.<>]{0,80}",' '.join(s.stripped_strings),re.I)[:20]])
        if 'rpbw' in link: show('Project',re.findall(r'[^" ]{0,50}(?:assets/|/api/|gardner|uploads/)[^" ]{0,85}',html,re.I)[:24])
    except Exception as e:print('Unavailable',link,str(e))
