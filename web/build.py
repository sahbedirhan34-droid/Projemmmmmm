# Dispatch web: src/ parçalarını tek sayfada birleştirir ve _site/ klasörüne yazar (GitHub Pages bunu yayınlar)
import json, os, shutil
D = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(D, 'src')
OUT = os.path.join(D, '_site')
oku = lambda f: open(os.path.join(S, f), encoding='utf-8').read()
css, body, data, app, gl = oku('style.css'), oku('body.html'), oku('data.js'), oku('app.js'), oku('gl.js')
mp = json.load(open(os.path.join(S, 'map.json'), encoding='utf-8'))
html = f'''<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>Dispatch</title>
<meta name="description" content="Dispatch: kaynakları belli, kısa ve sade haberler. Canlı piyasa, canlı bant, dünya küresi.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Bitter:wght@800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
{css}</style></head><body>
{body}
<script>
{gl}
</script>
<script>
{data}
const MAP={json.dumps(mp, ensure_ascii=False)};
{app}
</script>
</body></html>'''
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
shutil.copy(os.path.join(D, 'kure.html'), os.path.join(OUT, 'kure.html'))
shutil.copytree(os.path.join(D, 'media'), os.path.join(OUT, 'media'))
open(os.path.join(OUT, '.nojekyll'), 'w').close()
print(len(html) // 1024, 'KB ->', OUT)
