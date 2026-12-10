"""Read atlas alpha to derive source rectangles and collision outlines. No image edits."""
from PIL import Image
import numpy as np
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
data = {}
for key in ['neon','space','food','sports','dino']:
    image = Image.open(root / 'assets' / 'worlds' / (key+'.png')).convert('RGBA')
    mask = np.asarray(image)[:,:,3] > 180
    # Ignore isolated antialiasing flecks between the three objects.
    columns = mask.sum(axis=0) > 20
    runs=[]
    for x in range(len(columns)):
        if columns[x] and (x==0 or not columns[x-1]): start=x
        if columns[x] and (x==len(columns)-1 or not columns[x+1]):
            if x-start>40: runs.append((start,x+1))
    if len(runs)!=3: raise ValueError((key,runs))
    parts=[]
    for x0,x1 in runs:
        ys=np.where(mask[:,x0:x1].any(axis=1))[0]; y0,y1=int(ys[0]),int(ys[-1]+1)
        w,h=x1-x0,y1-y0
        upper=[]; lower=[]
        for xx in sorted(set([0,w-1]+list(range(0,w,5)))):
            yy=np.where(mask[y0:y1,x0+xx])[0]
            if len(yy):
                upper.append([round(xx/w,5),round(int(yy[0])/h,5)])
                lower.append([round(xx/w,5),round(int(yy[-1]+1)/h,5)])
        parts.append({'source':[x0,y0,w,h],'outline':upper+lower[::-1]})
    data[key]=parts
    print(key, [p['source'] for p in parts])
(root/'src'/'world-atlas-data.js').write_text('// Generated alpha-derived geometry; artwork and collision share these silhouettes.\nexport const WORLD_ATLASES='+json.dumps(data,separators=(',',':'))+';\n')
