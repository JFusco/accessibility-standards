"""Compare official accessibility documents with the last reviewed observation."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
import json
import os
from pathlib import Path
import re
from urllib.parse import urldefrag, urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from retained_root import verify_retained_root
from source_document import APG_INDEX, DocumentText, apg_page_url, describe, sha

ROOT = Path(__file__).resolve().parents[1]
HOSTS = {'www.w3.org', 'html.spec.whatwg.org'}
LIMIT = 16 * 1024 * 1024
METADATA_LIMIT = 4 * 1024 * 1024

def official(url):
    parsed = urlsplit(url)
    if parsed.scheme != 'https' or parsed.netloc not in HOSTS:
        raise ValueError('Outside the registered official hosts')
    return url

class Redirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers, official(newurl))

def inventory(mode):
    sources = json.loads((ROOT / 'src/sources.yml').read_text())['authorities']
    authorities = {entry['id']: official(entry['url']) for entry in sources}
    docs = {url: {} for url in authorities.values()}
    for folder in ('patterns', 'semantics', 'foundations', 'policies'):
        for path in sorted((ROOT / 'src' / folder).rglob('*.yml')):
            value = json.loads(path.read_text())
            for record in value if isinstance(value, list) else [value]:
                for ref in record.get('standards_refs', []):
                    docs[authorities[ref['authority']]].setdefault('', set()).add(record['id'])
                    if mode == 'full':
                        url, fragment = urldefrag(ref['url'])
                        docs.setdefault(official(url), {}).setdefault(fragment, set()).add(record['id'])
    if mode == 'full':
        coverage = json.loads((ROOT / 'src/coverage/aria-apg.yml').read_text())
        for table in ('patterns', 'practices'):
            ids = docs.setdefault(official(coverage[f'{table}_url']), {}).setdefault('', set())
            ids.update(record_id for row in coverage[table] for record_id in row['record_ids'])
    return docs

def fetch_html(url):
    request = Request(official(url), headers={'User-Agent': 'AccessibilityStandards/1.0 (+https://github.com/JFusco/accessibility-standards)'})
    with build_opener(Redirect()).open(request, timeout=20) as response:
        if response.headers.get_content_type() not in ('text/html', 'application/xhtml+xml'):
            raise ValueError('Expected HTML')
        expected_length = response.length
        content = response.read(LIMIT + 1)
        if len(content) > LIMIT:
            raise ValueError('Document exceeds scan limit')
        if expected_length is not None and len(content) < expected_length:
            raise ValueError(f'Incomplete document: expected {expected_length} bytes, received {len(content)}')
        return content.decode(response.headers.get_content_charset() or 'utf-8'), official(response.geturl())


def edition_for(url, candidate):
    parsed = urlsplit(candidate)
    source = urlsplit(url)
    if parsed.scheme != 'https' or parsed.netloc != source.netloc or parsed.query or parsed.fragment:
        return False
    if parsed.netloc == 'www.w3.org':
        pattern = (r'/TR/\d{4}/[A-Za-z]+-' + re.escape(source.path.strip('/').split('/')[-1]) + r'-\d{8}/'
                   if candidate != url else r'/TR/\d{4}/[A-Za-z0-9.-]+-\d{8}/')
        return re.fullmatch(pattern, parsed.path) is not None
    return source.path == '/' and re.fullmatch(r'/commit-snapshots/[a-f0-9]{40}/', parsed.path) is not None


def immutable_edition(url, resolved, html, links):
    for href in dict.fromkeys([resolved, *links]):
        try:
            candidate = urljoin(url, href)
            if not edition_for(url, candidate):
                continue
        except ValueError:
            continue
        if candidate == resolved:
            return candidate
        try:
            evidence, final = fetch_html(candidate)
            if candidate == final and evidence == html:
                return candidate
        except (OSError, HTTPException, LookupError, ValueError):
            pass
    return None


def observe(item, resolve_editions=False, retain=False):
    url, anchors = item
    locators = {key: sorted(ids) for key, ids in sorted(anchors.items())}
    result = {'url': url, 'locators': locators}
    version, snapshot = None, None
    try:
        html, resolved = fetch_html(url)
        parser = DocumentText(locators)
        parser.feed(html)
        parser.close()
        if not parser.parts:
            raise ValueError('Empty document')
        document, _ = describe(html, url, locators, parser, resolved)
        result['sha256'] = document['sha256']
        result['missing_anchors'] = sorted(key for key in anchors if key and key not in document['passages'])
        edition = immutable_edition(url, resolved, html, parser.links) if resolve_editions else None
        version = {**document, 'edition': edition}
        if retain and edition is None:
            snapshot = {'url': url, 'representation': version['representation'], 'html': html}
            if resolved != url:
                snapshot['resolved'] = resolved
    except (OSError, HTTPException, LookupError, ValueError) as error:
        result['error'] = str(error)
    return result, version, snapshot


def applies_to_scope(reviewed, locators):
    return reviewed is not None and all(reviewed['locators'].get(fragment) == ids for fragment, ids in locators.items())


def structural_difference(observed, reviewed, locators):
    if not observed or not reviewed:
        return False
    previous = reviewed['document']
    if observed['linkAssociations'] != previous['linkAssociations']:
        return True
    for fragment in locators:
        if fragment not in reviewed['locators']:
            continue
        before = previous['passages'].get(fragment)
        after = observed['passages'].get(fragment)
        if before is None or after is None:
            if before != after:
                return True
        elif before['sha256'] != after['sha256'] or (
                previous['sha256'] == observed['sha256'] and (before['start'], before['end']) != (after['start'], after['end'])):
            return True
    return False


def validate_reviewed_records(records, baseline):
    digest = re.compile(r'[a-f0-9]{64}')
    for url, value in records.items():
        try:
            document, locators, origin = value['document'], value['locators'], value['origin']
            assert official(url) == url
            if 'retainedCopy' in value:
                if url in APG_INDEX:
                    raise ValueError('APG indexes cannot use a text-only retained root receipt')
                verify_retained_root(ROOT, url, value)
            elif document['edition'] is None:
                archive = value['capture']
                assert all(archive[name] == origin[name] for name in ('run', 'attempt', 'revision'))
                assert type(archive['artifact']) is int and archive['artifact'] > 0 and digest.fullmatch(archive['sha256'])
            else:
                assert edition_for(url, document['edition'])
            assert all(type(origin[name]) is int and origin[name] > 0 for name in ('run', 'attempt'))
            assert re.fullmatch(r'[a-f0-9]{40}', origin['revision'])
            assert document['sha256'] == baseline.get(url) and digest.fullmatch(document['sha256'])
            assert digest.fullmatch(document['representation'])
            assert set(document['passages']) == set(locators)
            links, associations = document['links'], document['linkAssociations']
            assert isinstance(links, list) and all(isinstance(link, str) for link in links)
            assert isinstance(associations, list)
            expected_pages = set()
            for pair in associations:
                assert isinstance(pair, list) and len(pair) == 2
                label, destination = pair
                assert isinstance(label, str) and isinstance(destination, str)
                page = apg_page_url(url, destination)
                assert digest.fullmatch(label) and page
                expected_pages.add(page)
            assert links == sorted(expected_pages)
            for fragment, ids in locators.items():
                passage = document['passages'][fragment]
                assert isinstance(ids, list) and ids == sorted(set(ids))
                assert passage['ids'] == ids and digest.fullmatch(passage['sha256'])
                assert type(passage['start']) is int and type(passage['end']) is int
                assert 0 <= passage['start'] < passage['end']
        except (AssertionError, KeyError, OSError, TypeError, ValueError) as error:
            raise ValueError(f'Reviewed evidence does not match the accepted source identity and locators for {url}') from error
    return records


def validate_changed_scope(current, previous, baseline, previous_baseline, contract_inventory):
    for url in previous_baseline.keys() - baseline.keys():
        if url in contract_inventory:
            raise ValueError(f'Cannot remove the accepted baseline for a registered source {url}')
    for url, digest in baseline.items():
        binding = current.get(url)
        if url in previous_baseline and previous_baseline[url] == digest and previous.get(url) == binding:
            continue
        if binding is None:
            raise ValueError(f'Accepted source digest requires a reviewed evidence binding for {url}')
        if binding.get('retainedCopy') and (previous_baseline.get(url) != digest or previous.get(url) is not None):
            raise ValueError(f'A retained copy may only document an existing unbound baseline for {url}')
        if url in previous_baseline and previous_baseline[url] != digest and previous.get(url) is None:
            raise ValueError(f'Advancing the accepted source digest requires historical evidence for {url}')
        expected = {key: sorted(ids) for key, ids in contract_inventory.get(url, {}).items()}
        if not expected or expected != binding['locators']:
            raise ValueError(f'New reviewed evidence must cover the complete registered inventory for {url}')


def reviewed_evidence(baseline):
    return validate_reviewed_records(json.loads((ROOT / 'sources/reviewed-evidence.json').read_text()), baseline)


def apg_coverage():
    data = json.loads((ROOT / 'src/coverage/aria-apg.yml').read_text())
    return {
        data[f'{kind}_url']: sorted(f"{data[f'{kind}_url']}{row['id']}/" for row in data[kind])
        for kind in ('patterns', 'practices')
    }


def write_metadata(path, value):
    content = (json.dumps(value, ensure_ascii=True, separators=(',', ':')) + '\n').encode('utf-8')
    if len(content) > METADATA_LIMIT:
        raise ValueError(f'Source metadata exceeds the 4 MiB artifact entry limit for {path.name}')
    path.write_bytes(content)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--mode', choices=['index','full'], required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--evidence-output', type=Path)
    parser.add_argument('--capture-output', type=Path, help='Private local staging input for seal-source-capture.mjs')
    args = parser.parse_args()
    if args.capture_output and not args.evidence_output:
        parser.error('--capture-output requires an evidence manifest')
    baseline = json.loads((ROOT/'sources/reviewed.json').read_text())
    docs = inventory(args.mode)
    capture = args.evidence_output is not None
    reviewed = reviewed_evidence(baseline)
    coverage = apg_coverage()
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(lambda item: observe(item, capture, args.capture_output is not None), sorted(docs.items())))
    observed, evidence = [], []
    for row, version, _ in results:
        old = baseline.get(row['url'])
        row['baseline'] = old
        row['status'] = ('unavailable' if 'error' in row else 'missing-locator' if row['missing_anchors']
                         else 'unreviewed' if not old else 'changed' if old != row['sha256'] else 'current')
        url = row['url']
        accepted = reviewed.get(url)
        expected_links = coverage.get(url) if url in APG_INDEX else None
        if version and (structural_difference(version, accepted, row['locators'])
                        or expected_links is not None and version['links'] != expected_links):
            scope = [version['passages'], version['linkAssociations'], expected_links]
            row['structural_change'] = sha(json.dumps(scope, sort_keys=True, separators=(',', ':')))
            if accepted:
                row['reviewed_representation'] = accepted['document']['representation']
                row['reviewed_origin'] = accepted['origin']
        evidence.append({'observation': row, 'observed': version, 'reviewed': accepted, 'expectedLinks': expected_links})
        observed.append(row)
    write_metadata(args.output, {'mode': args.mode, 'documents': observed})
    if capture:
        origin = {
            'run': int(os.environ['GITHUB_RUN_ID']), 'attempt': int(os.environ['GITHUB_RUN_ATTEMPT']),
            'revision': os.environ['GITHUB_SHA'],
        }
        manifest = {'version': 1, 'origin': origin, 'mode': args.mode, 'documents': evidence, 'reportIncluded': True}
        if args.capture_output:
            manifest['sealedCapture'] = True
            descriptor = os.open(args.capture_output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
            with os.fdopen(descriptor, 'w', encoding='utf-8') as file:
                json.dump({'origin': origin, 'documents': [value for _, _, value in results if value]},
                          file, ensure_ascii=False, separators=(',', ':'))
        write_metadata(args.evidence_output, manifest)
    attention = sum(row['status'] != 'current' or 'structural_change' in row for row in observed)
    print(f'{len(observed)} official documents checked; {attention} need attention')

if __name__ == '__main__':
    main()
