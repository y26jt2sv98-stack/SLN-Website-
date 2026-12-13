"""Tell search engines (Bing, Yandex and others via IndexNow) that the site's pages changed.
Run AFTER a production deploy, never before: the key file must already be live. `npm run deploy` runs it for you."""
import json, re, sys, urllib.request
SITE = 'https://studentleadershipnetwork.co.uk'
KEY = '5b3f9c2e8a714d06b1e7c4a9d2f86e31'  # public by design: served at /<key>.txt (site/public)
urls = re.findall(r'<loc>([^<]+)</loc>', open('../site/dist/sitemap.xml', encoding='utf-8').read())
UA = {'User-Agent': 'sln-indexnow/1.0'}  # Cloudflare's bot protection refuses Python's default user agent
live = urllib.request.urlopen(urllib.request.Request(f'{SITE}/{KEY}.txt', headers=UA), timeout=15).read().decode().strip()
if live != KEY:
    sys.exit('key file not live yet: deploy first')
req = urllib.request.Request('https://api.indexnow.org/indexnow', data=json.dumps(
    {'host': SITE.split('//')[1], 'key': KEY, 'keyLocation': f'{SITE}/{KEY}.txt', 'urlList': urls}).encode(),
    headers={'Content-Type': 'application/json; charset=utf-8', **UA})
print(urllib.request.urlopen(req, timeout=30).status, f'{len(urls)} URLs submitted')
