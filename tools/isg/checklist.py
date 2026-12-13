"""Build a factual checklist from Gardner public visitor guides. No images or curatorial prose are copied."""
import json, re, time, urllib.request, urllib.robotparser
from urllib.parse import urljoin, urlsplit
from bs4 import BeautifulSoup

ROOT = 'https://www.gardnermuseum.org'
UA = 'SipStackISG/1.0 (+https://github.com/Sip-Coder/Sip-Stack)'
def read(path):
    url = urljoin(ROOT, path)
    assert urlsplit(url).netloc == 'www.gardnermuseum.org'
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=18) as res:
        return res.read(5000000)

robots = urllib.robotparser.RobotFileParser()
robots.parse(read('/robots.txt').decode().splitlines())
def page(path):
    if not robots.can_fetch(UA, urljoin(ROOT, path)):
        raise ValueError('path unavailable')
    time.sleep(1.25)
    return BeautifulSoup(read(path),'html.parser')

def label(tag):
    return ' '.join(tag.stripped_strings) if tag else ''

def checklist(path):
    room = page(path)
    data = dict(name=label(room.find('h1')), path=path, walls={})
    link = room.find('a',href=re.compile('/isgm_rooms/modals/room/[0-9]+/guide/nojs'))
    if not link:
        return data
    guide = page(link['href'])
    names = {n['data-modal-main-target']:label(n) for n in guide.select('.nav__item[data-modal-main-target]')}
    data['guide'] = link['href']
    for section in guide.select('div.wall-guide-content[data-modal-wall-index]'):
        key = section['data-modal-wall-index']
        side = names.get(key, key)
        entries = data['walls'].setdefault(side, [])
        for h in section.select('h4'):
            number, sep, title = label(h).partition('. ')
            if not sep or not number.isdigit():
                continue
            desc = label(h.find_next_sibling('p'))
            status = 'absent' if re.search(r'\bstolen\b',desc,re.I) else 'facsimile' if 'reproduction' in desc.lower() else ''
            entries.append([int(number),title.strip(' .,;'),status])
    return data

def run():
    out = []
    index = page('/experience/rooms')
    paths = sorted({a['href'] for a in index.select('a[href^="/experience/rooms/"]')})
    assert paths, 'Check the museum room index'
    print("Room index", len(paths))
    for url in paths:
        try:
            entry = checklist(url)
            out.append(entry)
            print("Guide", json.dumps(entry, ensure_ascii=False),flush=True)
        except Exception as exc:
            print('Missing',url,str(exc))
    for path in ['/visit','/visit/plan-your-visit','/experience/courtyard','/experience/courtyard/nasturtiums']:
        try:
            links = {a['href'] for a in page(path).select('a[href]') if re.search(r'courtyard/|map.*pdf|[Ff]loor|garden.*pdf',a['href'])}
            print('References', path, json.dumps(sorted(links)))
        except Exception as exc:
            print('Unavailable',path,str(exc))
    with open('gardner-checklist.json','w',encoding='utf-8') as f:
        json.dump(out,f,ensure_ascii=False,indent=2)
    assert out and any(room['walls'] for room in out), 'No wall guides'
if __name__ == '__main__':
    run()
