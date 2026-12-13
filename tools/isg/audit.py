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
for room,path in enumerate(["https://www.gardnermuseum.org/isgm_rooms/modals/room/44/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/45/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/46/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/49/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/50/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/52/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/53/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/54/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/55/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/56/guide/nojs","","","https://www.gardnermuseum.org/isgm_rooms/modals/room/58/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/14/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/59/guide/nojs","https://www.gardnermuseum.org/isgm_rooms/modals/room/60/guide/nojs","","","https://www.gardnermuseum.org/isgm_rooms/modals/room/62/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/64/guide/nojs","","https://www.gardnermuseum.org/isgm_rooms/modals/room/66/guide/nojs"]):
    if not path: continue
    try:
        soup=BeautifulSoup(fetch(path),'html.parser')
        for section in soup.select('div.wall-guide-content[data-modal-wall-index]'):
            index=int(section['data-modal-wall-index'])-1
            for h in section.select('h4'):
                no,_,title=h.get_text(' ',strip=True).partition('. ')
                if not no.isdigit(): continue
                entries=[];key='%s.%s.%s'%(room,index,no)
                for nxt in h.find_next_siblings():
                    if nxt.name in ['h4','h3']: break
                    if nxt.name in ('ul','ol'):
                        for li in nxt.find_all('li',recursive=False):
                            text=' '.join(li.stripped_strings)
                            show('Item',[key,text[:275],[a.get('href') for a in li.select('a[href]')]])
                    else:
                        text=' '.join(nxt.stripped_strings)
                        entries.append([nxt.name,text[:360]])
                if key in ('0.0.14','25.1.10','12.2.6','15.1.5') or len(entries)>1:
                    show('Locator',[key,title[:75],entries[:6]])
    except Exception as e: print('Unavailable',room,str(e))
