import sys,numpy as np,cv2
from PIL import Image
src,dst=sys.argv[1],sys.argv[2]
a=np.array(Image.open(src).convert('RGB'));h,w=a.shape[:2]
af=a.astype(float)
near=(a.min(axis=2)>232).astype(np.uint8)
n,lab,stats,_=cv2.connectedComponentsWithStats(near)
edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
pure=(a.min(axis=2)>246)
bg=np.zeros((h,w),bool);k=np.ones((9,9),np.uint8);k2=np.ones((25,25),np.uint8)
for i in range(1,n):
    area=stats[i,cv2.CC_STAT_AREA]
    if i in edge: bg|=lab==i;continue
    if area<60: continue
    x,y,ww,hh=stats[i,:4];x0,y0=max(0,x-16),max(0,y-16);x1,y1=min(w,x+ww+16),min(h,y+hh+16)
    m=(lab[y0:y1,x0:x1]==i).astype(np.uint8)
    p=pure[y0:y1,x0:x1][m>0].mean()
    ring=(cv2.dilate(m,k2)>0)&(cv2.dilate(m,k)==0)
    R,G,B=[af[y0:y1,x0:x1,c][ring].mean() for c in range(3)]
    hairy=R>170 and G/R>.62 and B/R<.8
    if (area>1200 and p>.85) or (hairy and p>.6): bg[y0:y1,x0:x1]|=m>0
alpha=np.where(bg,0,255).astype(np.uint8)
alpha=cv2.GaussianBlur(cv2.erode(alpha,np.ones((3,3),np.uint8)),(3,3),0)
Image.fromarray(np.dstack([a,alpha]),'RGBA').save(dst)
