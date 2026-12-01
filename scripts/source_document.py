"""Normalization and scoped evidence for a single official HTML representation."""
from collections import defaultdict
import hashlib
from html.parser import HTMLParser
import re
from urllib.parse import unquote, urljoin, urlsplit

TITLE_CODE = re.compile(r'</?code\s*>', re.IGNORECASE)
HEADINGS = {f'h{rank}': rank for rank in range(1, 7)}
VOID = frozenset('area base br col embed hr img input link meta param source track wbr'.split())
PARAGRAPH_CLOSERS = HEADINGS.keys() | set(
    'address article aside blockquote center dd details dialog dir div dl dt fieldset figcaption figure '
    'footer form header hgroup hr li listing main menu nav ol p plaintext pre search section summary table ul xmp'.split()
)
BUTTON_SCOPE_BOUNDARIES = frozenset('applet button caption html marquee object table td th template'.split())
APG_INDEX = frozenset((
    'https://www.w3.org/WAI/ARIA/apg/patterns/',
    'https://www.w3.org/WAI/ARIA/apg/practices/',
))


def sha(value):
    return hashlib.sha256(value.encode('utf-8')).hexdigest()


class DocumentText(HTMLParser):
    def __init__(self, fragments=()):
        super().__init__()
        self.parts = []
        self.hidden = 0
        self.anchors = set()
        self.in_title = False
        self.fragments = {unquote(fragment) for fragment in fragments if fragment}
        self.targets = defaultdict(list)
        self.headings = []
        self.open_elements = []
        self.links = []
        self.link = None
        self.link_entries = []
        self.base_href = None

    def handle_starttag(self, tag, attrs):
        if tag == 'title':
            self.in_title = True
        if tag in ('script', 'style', 'template'):
            self.hidden += 1

        names = {value for key, value in attrs if value and (key == 'id' or (tag == 'a' and key == 'name'))}
        self.anchors.update(names)
        if self.hidden:
            return
        if tag in PARAGRAPH_CLOSERS:
            self.close_in_scope({'p'}, BUTTON_SCOPE_BOUNDARIES)
        if tag == 'li':
            self.close_in_scope({'li'}, {'ul', 'ol', 'menu'})
        elif tag in {'dt', 'dd'}:
            self.close_in_scope({'dt', 'dd'}, {'dl'})
        elif tag in {'td', 'th'}:
            self.close_in_scope({'td', 'th'}, {'tr', 'table'})
        elif tag == 'tr':
            self.close_in_scope({'tr'}, {'table', 'thead', 'tbody', 'tfoot'})
        if tag == 'base' and self.base_href is None:
            self.base_href = dict(attrs).get('href')

        position = len(self.parts)
        if tag in HEADINGS:
            self.headings.append((position, HEADINGS[tag]))
        if tag == 'a' and (href := dict(attrs).get('href')):
            self.links.append(href)
            self.link = (href, position)
        targets = []
        for name in names & self.fragments:
            target = [position, None, len(self.headings) - 1 if tag in HEADINGS else None]
            self.targets[name].append(target)
            targets.append(target)
        if tag not in VOID:
            self.open_elements.append((tag, targets))

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag in ('script', 'style', 'template') and self.hidden:
            self.hidden -= 1
            return
        if self.hidden:
            return
        if tag == 'a' and self.link:
            href, start = self.link
            self.link_entries.append((href, ' '.join(self.parts[start:])))
            self.link = None
        for index in range(len(self.open_elements) - 1, -1, -1):
            if self.open_elements[index][0] == tag:
                self.close_elements(index)
                break

    def close_elements(self, index):
        for _, targets in self.open_elements[index:]:
            for target in targets:
                target[1] = len(self.parts)
        del self.open_elements[index:]

    def close_in_scope(self, tags, boundaries):
        for index in range(len(self.open_elements) - 1, -1, -1):
            prior = self.open_elements[index][0]
            if prior in boundaries:
                return
            if prior in tags:
                self.close_elements(index)
                return

    def close(self):
        super().close()
        self.close_in_scope({'p'}, BUTTON_SCOPE_BOUNDARIES)

    def handle_data(self, data):
        if not self.hidden:
            if self.in_title:
                # Python 3.14 preserves the APG's literal inline code tags in titles.
                data = TITLE_CODE.sub(' ', data)
            self.parts.extend(data.split())

    def bounds(self, fragment):
        if not fragment:
            return 0, len(self.parts)
        targets = self.targets[unquote(fragment)]
        if len(targets) != 1:
            return None
        start, end, heading = targets[0]
        if heading is not None:
            _, rank = self.headings[heading]
            end = next((position for position, other in self.headings[heading + 1:] if other <= rank), len(self.parts))
        return (start, end) if end is not None and end > start else None


def apg_page_url(url, destination):
    if url not in APG_INDEX:
        return None
    prefix = urlsplit(url).path
    target = urlsplit(destination)
    if target.scheme != 'https' or target.netloc != 'www.w3.org' or not target.path.startswith(prefix):
        return None
    page = target.path[len(prefix):].strip('/')
    if re.fullmatch(r'[a-z0-9-]+', page):
        return f'{url}{page}/'
    return None


def index_links(url, entries, base_href=None, resolved=None):
    if url not in APG_INDEX:
        return [], []
    try:
        base = urljoin(resolved or url, base_href) if base_href is not None else resolved or url
    except ValueError:
        base = resolved or url
    pages = set()
    associations = []
    for href, label in entries:
        try:
            destination = urljoin(base, href)
            page = apg_page_url(url, destination)
        except ValueError:
            continue
        if page:
            pages.add(page)
            associations.append([sha(label), destination])
    return sorted(pages), associations


def describe(html, url, locators, parser=None, resolved=None):
    if parser is None:
        parser = DocumentText(locators)
        parser.feed(html)
        parser.close()
    words = parser.parts
    text = ' '.join(words)
    offsets, offset = [], 0
    for word in words:
        offsets.append(offset)
        offset += len(word) + 1
    offsets.append(offset)
    selected = {}
    for fragment, ids in sorted(locators.items()):
        bounds = parser.bounds(fragment)
        if bounds is None or not words:
            continue
        first, after = bounds
        start, end = offsets[first], offsets[after] - 1
        selected[fragment] = {'ids': sorted(ids), 'start': start, 'end': end, 'sha256': sha(text[start:end])}
    links, associations = index_links(url, parser.link_entries, parser.base_href, resolved)
    version = {'resolved': resolved} if resolved and resolved != url else {}
    return {
        **version,
        'sha256': sha(text),
        'representation': sha(html),
        'passages': selected,
        'links': links,
        'linkAssociations': associations,
    }, text
