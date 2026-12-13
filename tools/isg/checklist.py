import urllib.request,urllib.parse,hashlib,base64,time,json
from PIL import Image
from io import BytesIO
files={"12.1.14":"Suicide lucretia.jpg","5.1.11":"Piero, hercules.jpg","9.0.8":"Botticelli - Madone de l'Eucharistie.jpg","0.2.16":"Eugène Delacroix - The Crusader - Isabella Stewart Gardner museum.jpg","7.3.7":"Giotto - The Presentation of the Christ Child in the Temple - P30w9 - Isabella Stewart Gardner Museum.jpg","25.0.2":"Degas - Joséphine Gaujelin, 1867.jpg","4.0.4":"Rembrandt van Rijn - Self-Portrait, Age 23 - P21n6 - Isabella Stewart Gardner Museum.jpg","4.0.8":"Van Dyck - Woman with a Rose, about 1635-1639.jpg","21.1.1":"Titian - Rape of Europa - Google Art Project.jpg","4.1.2":"Portrait of Sir William Butts (ca.1543) - Hans Holbein II (Isabella Stewart Gardner Museum).jpg","12.1.1":"Raphael Pietà.jpg","4.2.15":"Francisco de Zurbarán - A Doctor of Law - P21s28 - Isabella Stewart Gardner Museum.jpg","0.2.3":"Édouard Manet - Madame Auguste Manet.jpg","23.3.17":"Francesco Guardi - View of the Riva degli Schiavoni and the Piazzetta - P25w47 - Isabella Stewart Gardner Museum.jpg","9.4.22":"Paolo Uccello - A Young Lady of Fashion - P27w58 - Isabella Stewart Gardner Museum.jpg","9.3.7":"Tintoretto - The Wedding Feast at Cana, about 1545.jpg","5.2.5":"Mantegna - The Virgin and Child with Infant Saint John the Baptist and Six Female Saints, about 1497-1500.jpg","9.0.17":"Botticelli - The Nativity, about 1482-1485.jpg","4.0.5":"Albrecht Dürer - A Man in a Fur Coat - P21n10 - Isabella Stewart Gardner Museum.jpg","21.3.9":"Jacopo Tintoretto - Zacharias Vendramin - P26w10 - Isabella Stewart Gardner Museum.jpg","21.1.14":"Velazquez-FelipIVdrBoston.jpg","25.0.8":"Joseph Mallord William Turner - The Roman Tower, Andernach - P1e12 - Isabella Stewart Gardner Museum.jpg","12.1.15":"Bellini - The Virgin with the Sleeping Child on a Parapet, about 1470-1475.jpg","21.1.10":"Anthony van Dyck - The Rape of Europa - P26e13 - Isabella Stewart Gardner Museum.jpg","4.1.3":"Hans Holbein the Younger - Lady Margaret (Bacon) Butts - P21e5 - Isabella Stewart Gardner Museum.jpg","23.ceiling":"Paolo Veronese - The Coronation of Hebe - P25c26 - Isabella Stewart Gardner Museum.jpg","5.3.17":"Fra Angelico - The Dormition and Assumption of the Virgin - P15w34 - Isabella Stewart Gardner Museum.jpg","4.2.10":"Peter Paul Rubens - Thomas Howard, Earl of Arundel - P21s15 - Isabella Stewart Gardner Museum.jpg","15.0.12":"Carpaccio - A Gondolier (recto), about 1514-1520.jpg","17.0.1":"EL JALEO-SINGER.jpg","7.3.1":"Isabella Stewart Gardner by John Singer Sargent.jpg"}
def publish(key,file):
    name=file.replace(' ','_')
    digest=hashlib.md5(name.encode()).hexdigest()
    esc=urllib.parse.quote(name)
    src='https://upload.wikimedia.org/wikipedia/commons/thumb/'+digest[:1]+'/'+digest[:2]+'/'+esc+'/500px-'+esc
    req=urllib.request.Request(src,headers={'User-Agent':'SipStackISG/1.0 (https://github.com/Sip-Coder/Sip-Stack)'})
    with urllib.request.urlopen(req,timeout=12) as r:
        img=Image.open(BytesIO(r.read(3500000))).convert('RGB')
    img.thumbnail((470,470) if key in ['17.0.1','12.1.14','21.1.1','23.ceiling','4.0.4','7.3.1'] else (288,288))
    out=BytesIO()
    img.save(out,format="WEBP",quality=77)
    enc=base64.b64encode(out.getvalue()).decode()
    print('Artwork',key,img.width,img.height,len(enc),flush=True)
    for i in range(0,len(enc),5500):
        print('Tile',key,enc[i:i+5500])
for key,path in files.items():
    try: publish(key,path)
    except Exception as e: print('Unavailable',key,str(e))
    time.sleep(1.6)
