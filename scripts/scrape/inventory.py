"""Public read-only inventory. Run from the repository root after installing
beautifulsoup4 and playwright with Chromium. Review diffs before updating content.
Never save HTML, cookies or request headers in source control.
"""
import json
import time
import urllib.robotparser
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlparse, urljoin
from xml.etree import ElementTree

from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

BASE = 'https://www.atozclosets.com/'
ORDER = 'www gallery process about-us free-consultation color blank hardware accessories catalog'.split()


def crawl(cache):
    cache.mkdir(exist_ok=True)
    rules = urllib.robotparser.RobotFileParser(BASE + 'robots.txt')
    rules.read()
    queue = [BASE, BASE + 'sitemap.xml']
    seen = set()
    while queue:
        url = queue.pop(0)
        parts = urlparse(url)
        if (url in seen or not url.startswith(BASE) or parts.query or parts.fragment
                or not rules.can_fetch('*', url) or '/' in parts.path[1:]):
            continue
        seen.add(url)
        time.sleep(1)
        with urlopen(url, timeout=40) as response:
            body = response.read()
        if parts.path.endswith('.xml'):
            queue.extend(n.text for n in ElementTree.fromstring(body).findall('.//{*}loc'))
            continue
        (cache / (parts.path[1:] or 'www')).write_bytes(body)
        queue.extend(urljoin(url, a['href']) for a in BeautifulSoup(body, 'html.parser').select('a[href]'))
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for name in ['gallery', 'hardware', 'accessories']:
            if not (cache / name).exists():
                continue
            tab = browser.new_page()
            tab.goto(BASE + name, wait_until='domcontentloaded')
            tab.wait_for_timeout(6000)
            counters = tab.get_by_test_id('gallery-counter')
            for group, counter in enumerate(counters.all()):
                for index in range(int(counter.inner_text().split('/')[-1])):
                    images = tab.locator('[data-testid="gallery-item-click-action-image-zoom"] img')
                    items = images.evaluate_all('els=>els.map(e=>[e.alt,e.src])')
                    (cache / f'{name}{group}-{index}.json').write_text(json.dumps(items))
                    if index + 1 < int(counter.inner_text().split('/')[-1]):
                        tab.get_by_test_id('gallery-nextButton').nth(group).click()
                        tab.wait_for_timeout(2000)
            tab.close()
        browser.close()


def extract(cache):
    pages, assets = {}, []
    def item(title, url):
        url = url.split('/v1/')[0]
        if '/39fe8f_' not in url:
            return dict(title=title, url=url)
        if url not in assets:
            assets.append(url)
        return dict(title=title, asset=assets.index(url))

    for key in ORDER + sorted(p.name for p in cache.iterdir() if '.' not in p.name and p.name not in ORDER and p.is_file()):
        raw = (cache / key).read_text()
        s = BeautifulSoup(raw, 'html.parser')
        pages[key] = dict(url=BASE + (key if key != 'www' else ''), title=s.title.text,
                          metadata={m.get('name', m.get('property')): m.get('content') for m in s.select('meta[name="description"],meta[property^="og:"]')},
                          links=sorted({a['href'] for a in s.select('a[href]')}),
                          text=list(s.stripped_strings),
                          images=[item(i.get('alt'), i['src']) for i in s.select('img[src]')])
    for key in ['gallery', 'hardware', 'accessories']:
        items = {}
        for group in range(3):
            for index in range(30):
                path = cache / f'{key}{group}-{index}.json'
                if not path.exists():
                    break
                for j, (title, url) in enumerate(json.loads(path.read_text())):
                    data = item(title, url)
                    section = j // 9 if group == index == 0 else group
                    items.setdefault(data['asset'], dict(**data, group=section))
        pages[key]['items'] = list(items.values())
    Path('content/original.json').write_text(json.dumps(dict(pages=pages, assets=assets), indent=2, ensure_ascii=False)+'\n')


if __name__ == '__main__':
    directory = Path('.crawl')
    crawl(directory)
    extract(directory)
