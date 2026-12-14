"""Refresh data/cyber-news.json with recent hotel and hospitality cybersecurity headlines.

Runs daily in GitHub Actions. Uses public news RSS search feeds, keeps only items from
the last 45 days that mention both a hospitality term and a security term, removes
duplicates, and stores headline, source, date and link only (never article text).
"""
import json, re, sys, html, datetime, email.utils, urllib.request, urllib.parse
import xml.etree.ElementTree as ET

QUERIES = [
    'hotel cyberattack', 'hotel data breach', 'hospitality ransomware',
    'hotel phishing scam', 'hotel chain cybersecurity incident', 'resort data breach guests',
]
HOSP = re.compile(r'\b(hotels?|hospitality|resorts?|casino|inns?|motels?|booking\.com|airbnb|marriott|hilton|hyatt|ihg|wyndham|choice hotels|best western|accor|mgm|caesars|guest)\b', re.I)
SEC = re.compile(r'\b(cyber\w*|data breach\w*|vendor breach\w*|breach(?:es|ed)? (?:of|affecting|exposes?) (?:guest|customer|personal|data)\w*|hack\w*|ransomware|phishing|malware|scam\w*|data leak|leaked|stolen data|fraud)\b', re.I)
MAX_AGE_DAYS, MAX_ITEMS = 45, 12

def fetch(q):
    url = 'https://news.google.com/rss/search?' + urllib.parse.urlencode({'q': q + ' when:30d', 'hl': 'en-US', 'gl': 'US', 'ceid': 'US:en'})
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (evergtech.com news refresher)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

def items():
    now = datetime.datetime.now(datetime.timezone.utc)
    seen, out = set(), []
    for q in QUERIES:
        try:
            root = ET.fromstring(fetch(q))
        except Exception as e:
            print('skip', q, e, file=sys.stderr); continue
        for it in root.iter('item'):
            title = html.unescape((it.findtext('title') or '').strip())
            link = (it.findtext('link') or '').strip()
            src_el = it.find('source')
            source = (src_el.text or '').strip() if src_el is not None else ''
            if source and title.endswith(' - ' + source):
                title = title[: -len(' - ' + source)]
            try:
                when = email.utils.parsedate_to_datetime(it.findtext('pubDate'))
            except Exception:
                continue
            if (now - when).days > MAX_AGE_DAYS or not link.startswith('https://'):
                continue
            if not (HOSP.search(title) and (SEC.search(title) or re.search(r'\bbreach', title, re.I) and re.search(r'\b(data|guest|record|leak|security|it)\b', title, re.I))):
                continue
            key = re.sub(r'[^a-z0-9]', '', title.lower())[:60]
            if key in seen:
                continue
            seen.add(key)
            out.append({'title': title, 'source': source, 'date': when.date().isoformat(), 'url': link})
    out.sort(key=lambda x: x['date'], reverse=True)
    return out[:MAX_ITEMS]

if __name__ == '__main__':
    found = items()
    path = 'data/cyber-news.json'
    if not found:
        print('No items found; keeping the previous file.'); sys.exit(0)
    data = {'updated': datetime.date.today().isoformat(), 'items': found}
    json.dump(data, open(path, 'w'), indent=1, ensure_ascii=False)
    print('Wrote', len(found), 'items')
