from pathlib import Path
from hashlib import sha256
import re, base64
root=Path(__file__).resolve().parents[1]
rev=lambda path:sha256((root/path).read_bytes()).hexdigest()[:12]
app=root/'app.js'
app_text=app.read_text()
app_text=re.sub(r'src="sky.webp(?:\?v=[a-f0-9]+)?"','src="sky.webp?v='+rev('sky.webp')+'"',app_text)
app.write_text(app_text)
index=root/'index.html'
markup=index.read_text()
lookup=r'(<script src="|<link rel="stylesheet" href=")([^"?]+)(?:\?v=[^"&]*)?(")'
markup=re.sub(lookup,lambda m:m[1]+m[2]+'?v='+rev(m[2])+m[3],markup)
index.write_text(markup)
html=markup.replace('<html lang="en">','<html lang="en" data-offline>')
def css(m):
 source=(root/m[1].split('?',1)[0]).read_text()
 def embed(match):
  asset=root/match[1]
  data=base64.b64encode(asset.read_bytes()).decode('ascii')
  return 'url("data:image/webp;base64,'+data+'")'
 source=re.sub(r'url\("([a-z0-9-]+\.webp)"\)',embed,source)
 return '<style>\n'+source+'\n</style>'
def js(m):
 path=m[1].split('?',1)[0]
 source=(root/path).read_text()
 if path=='app.js':
  url='data:image/webp;base64,'+base64.b64encode((root/'sky.webp').read_bytes()).decode('ascii')
  source=re.sub(r'src="sky.webp(?:\?v=[a-f0-9]+)?"','src="'+url+'"',source)
 if path=='vendor/three.min.js':source='/*!\n'+(root/'vendor/three.LICENSE').read_text()+'\n*/\n'+source
 source=re.sub(r'</script',r'<\\/script',source,flags=re.I)
 return '<script>\n'+source+'\n</script>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css,html)
html=re.sub(r'<script src="([^"]+)"></script>',js,html)
file=root/'Sky-Scouts.html'
tmp=file.with_suffix('.building');tmp.write_text(html);tmp.replace(file)
print('Offline game',file.stat().st_size,'bytes')
