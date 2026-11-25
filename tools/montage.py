# python tools/montage.py <out.jpg> <cropW> <cropH> <cols> <frames...>  — crop the centre of each frame and tile (QA film strips)
import sys
from PIL import Image
out,cw,ch,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);fs=sys.argv[5:]
ims=[]
for f in fs:
    im=Image.open(f).convert('RGB');W,H=im.size;x=(W-cw)//2;y=(H-ch)//2+int(H*0.04);ims.append(im.crop((x,y,x+cw,y+ch)))
rows=(len(ims)+cols-1)//cols
sh=Image.new('RGB',(cols*cw,rows*ch),(255,255,255))
for i,im in enumerate(ims):sh.paste(im,((i%cols)*cw,(i//cols)*ch))
sh.save(out,quality=88);print(sh.size)
