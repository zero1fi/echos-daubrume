# Assemble les photos du test « poses » en une planche : python planche.py <préfixe>
import sys,os
from PIL import Image
p=sys.argv[1]; c=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','captures',''); v=['velo-'+d for d in('down','left','up','right')]; l=[n for n in('cafe','bar','parc','guilde','fontaine','maison','boutique','bourg','multi-assis','multi-velo') if os.path.exists(c+p+'-'+n+'.png')]
o=Image.new('RGB',(1280,200+320*((len(l)+2)//3)))
for i,n in enumerate(v): o.paste(Image.open(c+p+'-'+n+'.png'),(i*320,0))
for i,n in enumerate(l): o.paste(Image.open(c+p+'-'+n+'.png'),(i%3*426,200+i//3*320))
o.save(c+p+'.png')
