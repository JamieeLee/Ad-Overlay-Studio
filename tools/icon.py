"""Generate a 256px PNG and Windows ICO for the purple/mint marquee mark, no dependencies."""
from pathlib import Path
import struct, zlib, math
root=Path(__file__).resolve().parent.parent/'desktop'
root.mkdir(exist_ok=True)
N=256
def rounded(x,y,x0,y0,x1,y1,r):
    dx=max(x0+r-x,0,x-(x1-r));dy=max(y0+r-y,0,y-(y1-r))
    return x0<=x<=x1 and y0<=y<=y1 and dx*dx+dy*dy<=r*r
def inside(x,y):
    if not rounded(x,y,6,6,250,250,48):return (0,0,0,0)
    t=(x+y)/512
    color=(int(26+34*t),int(19+7*t),int(53+35*t),255)
    if rounded(x,y,30,52,226,204,24):color=(158,116,247,255)
    if rounded(x,y,38,60,218,196,17):color=(19,17,34,255)
    if rounded(x,y,56,82,200,170,14):color=(46,33,74,255)
    # Three bright scrolling strokes and a mint left-facing chevron.
    for x0,x1,yy in [(104,183,102),(104,169,122),(104,183,142)]:
        if rounded(x,y,x0,yy,x1,yy+11,5):color=(242,235,255,255)
    if 62<=x<=96 and abs(y-126)<=25 and abs((x-66)-abs(y-126))<7:color=(133,241,214,255)
    for x0,x1,yy in [(30,78,218),(91,135,218),(148,226,218)]:
        if rounded(x,y,x0,yy,x1,yy+7,3):color=(133,241,214,255)
    return color
raw=bytearray()
for y in range(N):
    raw.append(0)
    for x in range(N):
        samples=[inside(x+dx,y+dy) for dx,dy in ((.25,.25),(.75,.25),(.25,.75),(.75,.75))]
        raw.extend(round(sum(c[k] for c in samples)/4) for k in range(4))
def chunk(name,data):return struct.pack('>I',len(data))+name+data+struct.pack('>I',zlib.crc32(name+data)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',N,N,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(bytes(raw),9))+chunk(b'IEND',b'')
(root/'icon.png').write_bytes(png)
(root/'icon.ico').write_bytes(struct.pack('<HHH',0,1,1)+struct.pack('<BBBBHHII',0,0,0,0,1,32,len(png),22)+png)
