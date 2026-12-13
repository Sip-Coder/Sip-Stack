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

from io import BytesIO
from PIL import Image
import numpy as np, soundfile as sf, lameenc,base64
from scipy import signal
def dump(key,data):
    s=base64.b64encode(data).decode('ascii')
    for i in range(0,len(s),5000):print('Encoded',key,s[i:i+5000])
def links():
    root='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/'
    for i,(path,notes) in enumerate({"Strings/Harp/KSHarp_{}_mf.wav":"C3 G3 D4 A4 C5 E5","Strings/Cello Section/susvib/susvib_{}_v1_1.wav":"G1 D2 A2 E3","Strings/Cello Section/pizzT/pizzT_{}_v1_RR1.wav":"G1 D2 A2 E3","Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_{}_p.wav":"A3 E4 A4 E5","Woodwinds/Flute/susNV/LDFlute_susNV_{}_v1_1.wav":"C3 E3 A3 E4","Woodwinds/Clarinet/susLong/DCClar_susLong_{}_v1_rr1_sum.wav":"F2 D3 A#3 F4","Woodwinds/Oboe/Sus/Oboe_Sus_{}_v1_Main.wav":"D3 A#3 F4","Keys/Upright Piano/Player_dyn1_rr1_{}.wav":"010 014 018 022 026 030","Keys/Organ/Quiet/NT5_Man3Quiet_{}_rr1.wav":"134 140 146 152 158 164"}.items()):
        for note in notes.split():
            try:
                key='sound'+str(i)+'_'+note
                audio,hz=sf.read(BytesIO(read(root+urllib.parse.quote(path.format(note)))),always_2d=True)
                v=np.mean(audio,axis=1)
                v=v[np.argmax(abs(v)>np.max(abs(v))*.02):]
                v=signal.resample_poly(v[:int(hz*4.1)],24000,hz)
                frame=v[4100:19500]
                ac=signal.correlate(frame,frame)[len(frame)-1:]
                ac/=ac[0]
                peaks=signal.find_peaks(ac[:540],distance=12)[0]
                pos=next(p for p in peaks if ac[p]>=.89*max(ac[peaks]))
                off=.5*(ac[pos-1]-ac[pos+1])/(ac[pos-1]+ac[pos+1]-2*ac[pos])
                pitch=round(69+12*np.log2(24000/(pos+off)/440),2)
                spec=abs(np.fft.rfft(frame*np.hanning(len(frame)),65536))
                f0=round(69+12*np.log2(np.argmax(spec)*24000/65536/440),2)
                fade=min(9200,int(len(v)/3))
                v[-fade:]*=np.linspace(1,0,fade)
                v[:50]*=np.linspace(0,1,50)
                v*=min(.81/abs(v).max(),.112/np.mean(v[:12000]**2)**.5)
                enc=lameenc.Encoder()
                enc.set_bit_rate(64)
                enc.set_in_sample_rate(24000)
                enc.set_channels(1)
                enc.set_quality(2)
                sound=bytes(enc.encode((v*32767).astype('<i2').tobytes())+enc.flush())
                show("Instrument",[key,pitch,f0,round(len(v)/24000,2),len(sound),round(np.mean(v[:12000]**2)**.5,4)])
                dump(key,sound)
            except Exception as e:show("Miss",[key,str(e)])
            time.sleep(.25)
def test():
    for path in ['/experience/collection/12492','/experience/collection/12488','/experience/collection/10804']:
        try:
            doc=BeautifulSoup(fetch(path),'html.parser')
            show('Check',[path,doc.title.get_text(),[' '.join(x.stripped_strings)[:300] for x in doc.select('main p') if re.search('rights|creativecommons|image|copyright|license|Smith|reprodu|©',x.text,re.I)][:6],[i['href'] for i in doc.select('a[href]') if 'creative' in i['href'] or i['href'].endswith('.jpg')][:8],[i.get('src','') for i in doc.find_all('img')][:4]])
        except Exception as e:show('Miss',[path,str(e)])
    try:
        b=fetch('/sites/default/files/images/art/104833.jpg')
        img=Image.open(BytesIO(b))
        show('Art',[img.size,len(b),img.format])
    except Exception as e:show('Miss',['P27e25',str(e)])
test()
links()