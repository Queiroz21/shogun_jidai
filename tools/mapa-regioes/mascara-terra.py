from PIL import Image
import numpy as np, sys
from scipy import ndimage as nd
W,H=384,256
im=np.array(Image.open(sys.argv[1]).convert('RGB').resize((W,H),Image.BILINEAR)).astype(int)
r,g,b=im[...,0],im[...,1],im[...,2]
br=(r+g+b)/3; mx=im.max(-1); mn=im.min(-1); sat=(mx-mn)/(mx+1)
water=((b>r+18)&(b>g+2)&(br<175)) | ((br<40)&(b>=g))
yy,xx=np.mgrid[0:H,0:W]; X=xx/W*100; Y=yy/H*100
snowzone=(X>15)&(X<80)&(Y<30)
gray=(sat<0.18)&(br>90)&~snowzone
land=~water & ~gray
land=nd.binary_opening(land,iterations=1)
land=nd.binary_closing(land,iterations=3)
land=nd.binary_fill_holes(land)
lab,n=nd.label(land)
sizes=nd.sum(land,lab,range(1,n+1))
keep=np.zeros_like(land)
for i,s in enumerate(sizes):
    if s>=30: keep|=lab==i+1
np.save(sys.argv[2],keep)
base=Image.open(sys.argv[1]).convert('RGB').resize((768,512))
m=Image.fromarray((keep*255).astype('uint8')).resize((768,512))
Image.composite(Image.blend(base,Image.new('RGB',(768,512),(255,0,0)),0.4),base,m).save(sys.argv[3])
