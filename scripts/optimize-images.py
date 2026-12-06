#!/usr/bin/env python3
"""Create derivatives without modifying originals; preserve ICC/EXIF/XMP metadata."""
from pathlib import Path
import concurrent.futures,hashlib,json,struct,subprocess,zlib
ROOT=Path(__file__).resolve().parents[1]
def dimensions(p):
 b=p.read_bytes();return struct.unpack('>II',b[16:24])
def png_icc(p):
 b=p.read_bytes();o=8
 while o+12<=len(b):
  size=struct.unpack('>I',b[o:o+4])[0];kind=b[o+4:o+8];data=b[o+8:o+8+size];o+=12+size
  if kind==b'iCCP':return zlib.decompress(data.split(b'\0',1)[1][1:])
 return b''
def webp_icc(p):
 b=p.read_bytes();o=12
 while o+8<=len(b):
  size=int.from_bytes(b[o+4:o+8],'little');kind=b[o:o+4];data=b[o+8:o+8+size];o+=8+size+(size%2)
  if kind==b'ICCP':return data
 return b''
def make(source,out,width,lossless=True):
 w,h=dimensions(source);out.parent.mkdir(exist_ok=True)
 args=['cwebp','-m','6','-mt','-metadata','all']
 args+=['-lossless','-exact'] if lossless else ['-q','85','-sharp_yuv']
 if width and w>width:args+=['-resize',str(width),'0']
 args+=[str(source),'-o',str(out)]
 if not out.exists():subprocess.run(args,check=True,capture_output=True)
 assert png_icc(source)==webp_icc(out),f'ICC mismatch: {source}'
 return {'src':str(out.relative_to(ROOT)), 'width':min(w,width) if width else w,'height':round(h*min(1,width/w)) if width else h,'bytes':out.stat().st_size,'lossless':lossless,'icc_bytes':len(webp_icc(out))}
def convert(source):
 w,h=dimensions(source);art=source.parent.name=='art';dest=ROOT/'assets'/('art-opt' if art else 'images-opt');stem=source.stem
 r={'original':str(source.relative_to(ROOT)),'original_width':w,'original_height':h,'original_bytes':source.stat().st_size,'original_sha256':hashlib.sha256(source.read_bytes()).hexdigest()}
 # No upscaling. Keep full screenshots at native resolution for crisp text.
 r['full']=make(source,dest/(stem+'-full.webp'),2560 if art else None)
 if art:r['thumb']=make(source,dest/(stem+'-thumb.webp'),800,False)
 elif stem!='home-approved':
  r['thumb']=make(source,dest/(stem+'-thumb.webp'),800)
  if w>800:r['preview']=make(source,dest/(stem+'-preview.webp'),1600)
 return r
if __name__=='__main__':
 sources=sorted((ROOT/'assets/art').glob('*.png'))+sorted((ROOT/'assets/images').glob('*.png'))
 # Replace the exploratory lossy file with the selected lossless full version.
 exploratory=ROOT/'assets/art-opt/01-pawfly-full.webp'
 if exploratory.exists():exploratory.unlink()
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
  results=[]
  for r in pool.map(convert,sources):
   results.append(r);print(r['original'],r['original_bytes'],'->',r['full']['bytes'],flush=True)
 out=ROOT/'assets/image-variants.json';out.write_text(json.dumps({r['original']:r for r in results},ensure_ascii=False,indent=2)+'\n')
 print('Original files preserved:',len(results),flush=True)
