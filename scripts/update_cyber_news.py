"""Refresh data/cyber-news.json with recent U.S. cybersecurity headlines about
hotels, travel, reservations and events.

Runs daily in GitHub Actions. Uses the U.S. edition of public news RSS search feeds,
keeps items from the last 45 days whose headline mentions one of the four topics AND a
security term, leans to U.S. stories (drops foreign-country sources and headlines about
other countries unless they also mention the U.S.), removes duplicates, and stores
headline, source, date, link and topic only (never article text).
"""
import json, re, sys, html, datetime, email.utils, urllib.request, urllib.parse
import xml.etree.ElementTree as ET

QUERIES = [
    # Hotels
    'hotel cyberattack', 'hotel data breach', 'casino cyberattack', 'resort data breach guests',
    'hotel phishing scam guests',
    # Travel
    'airline cyberattack', 'airport cyberattack', 'travel company data breach', 'cruise line data breach',
    # Reservations
    'reservation system cyberattack', 'booking scam travelers', 'online travel agency data breach',
    'vacation rental scam',
    # Events
    'ticketing data breach', 'event ticket scam', 'venue cyberattack', 'conference attendees data breach',
    # U.S.-specific
    'Las Vegas casino cyberattack', 'US airline data breach', 'US airport cyberattack', 'Ticketmaster scam',
    'Airbnb scam travelers', 'Expedia scam', 'Marriott data breach', 'Hilton phishing', 'FBI travel scam warning',
    'FTC travel booking scam',
]

TOPICS = [  # first match wins; order = display priority
    ('Hotels', r'hotels?|resorts?|motels?|inns?|casinos?|hospitality|marriott|hilton|hyatt|ihg|wyndham|choice hotels|best western|mgm|caesars|golden nugget|sahara|guests?'),
    ('Events', r'events?|tickets?|ticketing|ticketmaster|live nation|eventbrite|stubhub|concerts?|stadiums?|venues?|arenas?|conventions?|conferences?|festivals?|super bowl'),
    ('Reservations', r'reservations?|bookings?|booking\.com|expedia|priceline|kayak|airbnb|vrbo|opentable|tripadvisor|travel agenc\w+|sabre|amadeus|vacation rentals?'),
    ('Travel', r'travel\w*|airlines?|airports?|flights?|cruises?|cruise lines?|tsa|rental cars?|car rentals?|passengers?|delta|united airlines|american airlines|southwest|jetblue|alaska airlines|spirit airlines|frontier airlines|amtrak'),
]
TOPICS = [(name, re.compile(r'\b(' + pat + r')\b', re.I)) for name, pat in TOPICS]

SEC = re.compile(r'\b(cyber\w*|data breach\w*|vendor breach\w*|hack\w*|ransomware|phishing|malware|scam\w*|data leak\w*|leaked|stolen data|fraud\w*|outage caused by|it outage|systems? attack)\b', re.I)
BREACH_CTX = re.compile(r'\bbreach', re.I)
DATA_CTX = re.compile(r'\b(data|guests?|customers?|records?|leak\w*|security|personal|information|vendor|system|accounts?)\b', re.I)

# Lean to U.S. stories
FOREIGN_TLD = set('uk jp kr in au ca de fr es it nl ie nz sg my ph za cn hk tw br mx ae pk ng ke ru pl se no dk fi ch at be pt gr tr il id th vn ar cl co.uk'.split())
FOREIGN_WORDS = re.compile(r"\b(UK|U\.K\.|Britain|British|Brits?|England|English|Scotland|Scottish|Wales|Welsh|Ireland|Irish|London|Europe|European|EU|Japan|Japanese|Tokyo|Osaka|Korea|Korean|Seoul|China|Chinese|India|Indian|Australia|Australian|Canada|Canadian|Singapore|Dubai|Thailand|Philippines|Malaysia|Indonesia|Germany|German|France|French|Spain|Spanish|Italy|Italian|Mexico|Mexican|Premier Inn|Travelodge|Ryanair|Jet2|Wizz|easyJet|IndiGo|Air India|TUI|Lufthansa|British Airways|Qantas|Emirates|Flair|WestJet|Air Canada|Philippine|Bacolod|NBI|Nasrid|Alhambra|Granada|lottery|Romania|Belgium|Belgian|Netherlands|Dutch|Greece|Greek|Portugal|Turkey|Brazil|Egypt|Vietnam|Israel|Ukraine|Russia|Poland|Sweden|Norway|Denmark|Switzerland|Austria|New Zealand|South Africa|Nigeria|Kenya|Pakistan|Bali|Hong Kong|Taiwan|Macau|Saudi|Qatar)\b", re.I)
US_WORDS = re.compile(r"\b(U\.S\.|US|USA|America|American|Americans|nationwide|FBI|FTC|TSA|Las Vegas|New York|NYC|Chicago|Los Angeles|Miami|Orlando|Atlanta|Boston|Dallas|Houston|Seattle|Denver|Phoenix|Philadelphia|Washington|Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|West Virginia|Wisconsin|Wyoming)\b")

# Brands and vendors that make a story U.S.-relevant on their own
US_BRANDS = re.compile(r"\b(Delta|United Airlines|American Airlines|Southwest|JetBlue|Alaska Airlines|Spirit Airlines|Frontier Airlines|Hawaiian Airlines|Allegiant|Amtrak|Greyhound|Carnival|Royal Caribbean|Norwegian Cruise|Ticketmaster|Live Nation|StubHub|SeatGeek|Eventbrite|AXS|Airbnb|Vrbo|Expedia|Priceline|Kayak|Hotels\.com|Booking Holdings|Marriott|Hilton|Hyatt|Wyndham|Choice Hotels|Best Western|MGM|Caesars|Golden Nugget|Sahara|Cendyn|Sabre|Otelier|Oracle Hospitality|Agilysys)\b", re.I)
# U.S. hospitality and travel trade press: their stories pass without a U.S. keyword
US_TRADE = re.compile(r"^(Hospitality Net|Hotel Management|Hotel Dive|Hotel News Now|CoStar|Skift|Hospitality Upgrade|HFTP|Hotel Business|Lodging Magazine|Hospitality Technology|Travel Weekly|Phocuswire|PhocusWire|Business Travel News|Travel Market Report|TravelPulse|Event Industry News|BizBash|Smart Meetings|Northstar Meetings|MeetingsNet|Convene|LoyaltyLobby|Claim Depot)$", re.I)
NOT_ATTACK = re.compile(r"not a cyber ?attack|traffic tickets?|parking tickets?|speeding tickets?|toll scam|citations?", re.I)

MAX_AGE_DAYS, MAX_ITEMS = 45, 20


def topic_of(title):
    for name, rx in TOPICS:
        if rx.search(title):
            return name
    return None


def is_us(title, source_url):
    if re.search(r'[^\x00-ɏ‐-›€]', title):  # non-Latin script
        return False
    host = urllib.parse.urlparse(source_url or '').hostname or ''
    parts = host.split('.')
    if len(parts) >= 2 and (parts[-1] in FOREIGN_TLD or '.'.join(parts[-2:]) in FOREIGN_TLD):
        return False
    if FOREIGN_WORDS.search(title) and not US_WORDS.search(title):
        return False
    return True


def keep(title, source_url, source=''):
    t = topic_of(title)
    if not t or NOT_ATTACK.search(title):
        return None
    if not (SEC.search(title) or (BREACH_CTX.search(title) and DATA_CTX.search(title))):
        return None
    if not is_us(title, source_url):
        return None
    us_signal = US_WORDS.search(title) or US_BRANDS.search(title) or US_TRADE.match(source or '')
    # Hotel stories pass unless they are clearly about another country; travel,
    # reservation and event stories need a clear U.S. signal.
    if t != 'Hotels' and not us_signal:
        return None
    return t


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
            source_url = src_el.get('url', '') if src_el is not None else ''
            if source and title.endswith(' - ' + source):
                title = title[: -len(' - ' + source)]
            try:
                when = email.utils.parsedate_to_datetime(it.findtext('pubDate'))
            except Exception:
                continue
            if (now - when).days > MAX_AGE_DAYS or not link.startswith('https://'):
                continue
            topic = keep(title, source_url, source)
            if not topic:
                continue
            key = re.sub(r'[^a-z0-9]', '', title.lower())[:60]
            if key in seen:
                continue
            seen.add(key)
            out.append({'title': title, 'source': source, 'date': when.date().isoformat(), 'url': link, 'topic': topic})
    out.sort(key=lambda x: x['date'], reverse=True)
    # keep a mix: at most 8 from any one topic
    mixed, count = [], {}
    for x in out:
        if count.get(x['topic'], 0) < 8:
            mixed.append(x); count[x['topic']] = count.get(x['topic'], 0) + 1
    return mixed[:MAX_ITEMS]


if __name__ == '__main__':
    found = items()
    path = 'data/cyber-news.json'
    if not found:
        print('No items found; keeping the previous file.'); sys.exit(0)
    data = {'updated': datetime.date.today().isoformat(), 'region': 'US', 'items': found}
    json.dump(data, open(path, 'w'), indent=1, ensure_ascii=False)
    counts = {}
    for x in found:
        counts[x['topic']] = counts.get(x['topic'], 0) + 1
    print('Wrote', len(found), 'items', counts)
