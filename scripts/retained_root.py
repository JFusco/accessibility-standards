"""Validate the public receipt for a pre-capture, root-only text observation."""
from datetime import datetime
import hashlib
import json
import re


def verify_retained_root(root, url, binding):
    key = binding['retainedCopy']
    if not isinstance(key, str) or not re.fullmatch(r'[a-f0-9]{64}', key):
        raise ValueError('Invalid historical receipt digest')
    data = (root / 'sources' / 'retained' / (key + '.json')).read_bytes()
    if hashlib.sha256(data).hexdigest() != key:
        raise ValueError('Historical receipt digest mismatch')
    receipt = json.loads(data)
    expected = {name: binding[name] for name in ('origin', 'locators', 'document')}
    document = expected['document']
    if 'html' in receipt or 'html' in document:
        raise ValueError('Historical source receipt cannot include raw HTML')
    passage = document['passages']['']
    archive = receipt['archive']
    collected_at = receipt['collectedAt']
    if isinstance(collected_at, str) and collected_at.endswith('Z'):
        collected_at = collected_at[:-1] + '+00:00'
    datetime.fromisoformat(collected_at)
    job = receipt['acquisition']['job']
    if (set(binding) != {*expected, 'retainedCopy'} or receipt['kind'] != 'retained-root-observation'
            or receipt['source'] != url
            or json.dumps(receipt['binding'], sort_keys=True) != json.dumps(expected, sort_keys=True)
            or archive['name'] != 'standards-observations' or type(archive['artifact']) is not int
            or archive['artifact'] <= 0 or not re.fullmatch(r'[a-f0-9]{64}', archive['sha256'])
            or not isinstance(job, str) or not job.strip()
            or set(binding['locators']) != {''} or not passage or passage['start'] != 0
            or passage['sha256'] != document['sha256'] or document['edition'] is not None
            or 'resolved' in document or document['links'] or document['linkAssociations']):
        raise ValueError('Historical source receipt must bind the complete text-only root and its acquisition')
