# planche de détails : python zoom.py sortie.png image.png:x0,y0,x1,y1 ...
import sys
from PIL import Image
o=Image.new('RGB',(1920,400*((len(sys.argv)-2+2)//3)))
for i,a in enumerate(sys.argv[2:]):
    n,b=a.split(':'); q=Image.open('../captures/'+n).convert('RGB').crop(tuple(map(int,b.split(',')))); k=min(636/q.width,396/q.height); o.paste(q.resize((int(q.width*k),int(q.height*k)),0),(i%3*640,i//3*400))
o.save('../captures/'+sys.argv[1])
