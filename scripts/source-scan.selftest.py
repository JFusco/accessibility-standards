import copy
import json
import os
from pathlib import Path
import runpy
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
from source_document import describe, sha

SCAN = runpy.run_path(str(Path(__file__).with_name('source-scan.py')))
DocumentText = SCAN['DocumentText']
ROOT = SCAN['ROOT']


def scan_fixture(directory, responses, locators, baseline, attempt, reviewed=None):
    sources = directory / 'sources'
    sources.mkdir(exist_ok=True)
    (sources / 'reviewed.json').write_text(json.dumps(baseline))
    (sources / 'reviewed-evidence.json').write_text(json.dumps(reviewed or {}))
    args = ['source-scan.py', '--mode', 'full', '--output', str(directory / f'scan-{attempt}.json'),
            '--evidence-output', str(directory / f'evidence-{attempt}.json'),
            '--capture-output', str(directory / f'capture-{attempt}.json')]
    origin = {'GITHUB_RUN_ID': '17', 'GITHUB_RUN_ATTEMPT': str(attempt), 'GITHUB_SHA': 'a' * 40}
    with (patch.dict(SCAN['main'].__globals__, ROOT=directory, inventory=lambda mode: locators,
                     fetch_html=lambda url: (responses[url], url), apg_coverage=lambda: {}),
          patch.dict(os.environ, origin), patch.object(sys, 'argv', args)):
        SCAN['main']()


class DocumentTitleTest(unittest.TestCase):
    def test_apg_title_and_literal_body_code(self):
        parser = DocumentText()
        parser.feed(
            '<title>Hiding Semantics with the <code>presentation</code> Role</title>'
            '<p id="example">Use &lt;code&gt; in the example.</p>'
        )
        self.assertEqual(
            ' '.join(parser.parts),
            'Hiding Semantics with the presentation Role Use <code> in the example.',
        )
        self.assertEqual(parser.anchors, {'example'})

    def test_literal_title_markup_preserves_word_boundaries(self):
        parser = DocumentText()
        parser.handle_starttag('title', [])
        parser.handle_data('Use<CODE>presentation</CODE>here')
        parser.handle_endtag('title')
        self.assertEqual(parser.parts, ['Use', 'presentation', 'here'])

        legacy_parser = DocumentText()
        legacy_parser.handle_starttag('title', [])
        legacy_parser.handle_data('Use')
        legacy_parser.handle_starttag('code', [])
        legacy_parser.handle_data('presentation')
        legacy_parser.handle_endtag('code')
        legacy_parser.handle_data('here')
        legacy_parser.handle_endtag('title')
        self.assertEqual(legacy_parser.parts, parser.parts)


class ApgIndexInventoryTest(unittest.TestCase):
    """An index observation reports the manifest's record IDs; linked pages keep their own baselines."""

    def test_index_locator_is_manifest_record_id_union(self):
        coverage = json.loads((ROOT / 'src/coverage/aria-apg.yml').read_text())
        baseline = json.loads((ROOT / 'sources/reviewed.json').read_text())
        docs = SCAN['inventory']('full')
        for table in ('patterns', 'practices'):
            index_url = coverage[f'{table}_url']
            union = {record_id for row in coverage[table] for record_id in row['record_ids']}
            with self.subTest(index=index_url):
                self.assertEqual(docs[index_url], {'': union})
                self.assertIn(index_url, baseline)
                for row in coverage[table]:
                    linked = f"{index_url}{row['id']}/"
                    self.assertIn(linked, docs, f'{linked} needs its own observation')
                    self.assertIn(linked, baseline, f'{linked} needs its own reviewed digest')

    def test_index_mode_observes_authority_roots_only(self):
        authorities = json.loads((ROOT / 'src/sources.yml').read_text())['authorities']
        self.assertEqual(set(SCAN['inventory']('index')), {entry['url'] for entry in authorities})


class PassageEvidenceTest(unittest.TestCase):
    def test_unicode_heading_range_contains_nested_content_and_stops_at_peer(self):
        fixture = json.loads((ROOT / 'tests/fixtures/source-evidence.json').read_text())
        document, text = describe(fixture['html'], fixture['url'], fixture['locators'])
        self.assertEqual(text, fixture['text'])
        passage = document['passages']['scope']
        self.assertEqual((passage['start'], passage['end']), (fixture['start'], fixture['end']))
        self.assertEqual(text[passage['start']:passage['end']], fixture['passage'])
        self.assertEqual(passage['sha256'], sha(fixture['passage']))

    def test_equal_words_with_a_moved_or_duplicate_id_keep_separate_locator_evidence(self):
        source, scope = 'https://www.w3.org/TR/example/', {'target': ['example.target']}
        earlier, _ = describe('<h2 id="target">Before</h2><h2>After</h2>', source, scope)
        later, _ = describe('<h2>Before</h2><h2 id="target">After</h2>', source, scope)
        ambiguous, _ = describe('<h2 id="target">Before</h2><h2 id="target">After</h2>', source, scope)
        self.assertEqual(earlier['sha256'], later['sha256'])
        self.assertNotEqual(earlier['representation'], later['representation'])
        self.assertTrue(SCAN['structural_difference'](later, {'locators': scope, 'document': earlier}, scope))
        self.assertEqual(ambiguous['passages'], {})

    def test_structural_change_preserves_historical_scope_when_contracts_are_added(self):
        url = 'https://www.w3.org/TR/example/'
        earlier = '<p id="target">First</p><p>Second</p>'
        later = '<p>First</p><p id="target">Second</p>'
        old_scope = {'target': ['A']}
        document, _ = describe(earlier, url, old_scope)
        document['edition'] = 'https://www.w3.org/TR/2024/REC-example-20240101/'
        accepted = {'document': document, 'locators': old_scope,
                    'origin': {'run': 5, 'attempt': 1, 'revision': 'a' * 40}}
        baseline = {url: document['sha256']}
        with TemporaryDirectory() as temp:
            directory = Path(temp)
            for attempt, html in enumerate((earlier, later), 1):
                with self.subTest(attempt=attempt):
                    scan_fixture(directory, {url: html}, {url: {'target': ['A', 'B']}},
                                 baseline, attempt, {url: accepted})
                    report = json.loads((directory / f'scan-{attempt}.json').read_text())
                    row, = report['documents']
                    self.assertEqual(row['status'], 'current')
                    self.assertEqual(row['sha256'], baseline[url])
                    if attempt == 1:
                        self.assertNotIn('structural_change', row)
                    else:
                        self.assertRegex(row['structural_change'], r'^[a-f0-9]{64}$')
                        self.assertEqual(row['reviewed_origin'], accepted['origin'])
                    manifest = json.loads((directory / f'evidence-{attempt}.json').read_text())
                    comparison, = manifest['documents']
                    self.assertEqual(comparison['reviewed'], accepted)
                    self.assertEqual(comparison['observation']['locators'], {'target': ['A', 'B']})
                    self.assertEqual(comparison['observed']['passages']['target']['ids'], ['A', 'B'])

    def test_apg_publisher_links_include_unregistered_entries_and_destination_only_change(self):
        source, scope = 'https://www.w3.org/WAI/ARIA/apg/patterns/', {'': ['pattern.example']}
        earlier, _ = describe('<a href="existing/">Example</a>', source, scope)
        later, _ = describe('<a href="unregistered/">Example</a>', source, scope)
        self.assertEqual(earlier['sha256'], later['sha256'])
        self.assertEqual(later['links'], [source + 'unregistered/'])
        self.assertTrue(SCAN['structural_difference'](later, {'locators': scope, 'document': earlier}, scope))

    def test_empty_heading_does_not_claim_its_peer_text(self):
        doc, _ = describe('<h2 id="target"></h2><h2>Peer</h2><p>Text</p>',
                          'https://www.w3.org/TR/example/', {'target': ['example.target']})
        self.assertEqual(doc['passages'], {})

    def test_link_swaps_are_structural_even_when_the_destination_set_is_equal(self):
        url = 'https://www.w3.org/WAI/ARIA/apg/patterns/'
        scope = {'': ['example.target']}
        old, _ = describe('<a href="first/">First</a><a href="second/">Second</a>', url, scope)
        new, _ = describe('<a href="second/">First</a><a href="first/">Second</a>', url, scope)
        self.assertEqual(old['links'], new['links'])
        self.assertEqual(old['sha256'], new['sha256'])
        self.assertTrue(SCAN['structural_difference'](new, {'locators': scope, 'document': old}, scope))

    def test_link_fragments_and_queries_preserve_the_page_inventory(self):
        url = 'https://www.w3.org/WAI/ARIA/apg/patterns/'
        scope = {'': ['pattern.example']}
        earlier, _ = describe('<a href="example/?view=full#first">Example</a>', url, scope)
        self.assertEqual(earlier['links'], [url + 'example/'])
        self.assertEqual(earlier['linkAssociations'], [[sha('Example'), url + 'example/?view=full#first']])
        accepted = {'document': {**earlier, 'edition': None}, 'locators': scope,
                    'origin': {'run': 5, 'attempt': 1, 'revision': 'a' * 40},
                    'capture': {'run': 5, 'attempt': 1, 'revision': 'a' * 40, 'artifact': 42, 'sha256': 'b' * 64}}
        SCAN['validate_reviewed_records']({url: accepted}, {url: earlier['sha256']})
        for suffix in ('?view=full#second', '?view=summary#first'):
            with self.subTest(suffix=suffix):
                later, _ = describe(f'<a href="example/{suffix}">Example</a>', url, scope)
                self.assertEqual(earlier['links'], later['links'])
                self.assertEqual(earlier['sha256'], later['sha256'])
                self.assertEqual(later['linkAssociations'], [[sha('Example'), url + 'example/' + suffix]])
                self.assertTrue(SCAN['structural_difference'](later, accepted, scope))

    def test_reviewed_binding_validates_provenance_without_requiring_today_s_inventory(self):
        source, scope = 'https://www.w3.org/TR/example/', {'target': ['example.target']}
        doc, _ = describe('<h2 id="target">Target</h2>', source, scope)
        doc['edition'] = 'https://www.w3.org/TR/2024/REC-example-20240101/'
        accepted = {'document': doc, 'locators': scope, 'origin': {'run': 5, 'attempt': 1, 'revision': 'a' * 40}}
        baseline = {source: doc['sha256']}
        self.assertEqual(SCAN['validate_reviewed_records']({source: accepted}, baseline), {source: accepted})
        self.assertFalse(SCAN['applies_to_scope'](accepted, {'target': ['example.other', 'example.target']}))
        for path, invalid in [
            (('origin', 'revision'), 'invalid'),
            (('document', 'representation'), 'invalid'),
            (('document', 'passages', 'target', 'ids'), 'invalid'),
            (('document', 'links'), ''),
            (('document', 'linkAssociations'), {}),
            (('document', 'linkAssociations'), [sha('not a pair')]),
            (('document', 'linkAssociations'), [[sha('label'), 123]]),
        ]:
            with self.subTest(path=path, invalid=invalid):
                test = copy.deepcopy(accepted)
                value = test
                for key in path[:-1]:
                    value = value[key]
                value[path[-1]] = invalid
                with self.assertRaises(ValueError):
                    SCAN['validate_reviewed_records']({source: test}, baseline)

    def test_implicit_paragraph_end_keeps_the_following_block_out_of_the_passage(self):
        source, scope = 'https://www.w3.org/TR/example/', {'scope': ['example.scope']}
        for implicit, closed in [
            ("<div><p id='scope'>First<p>Second</div>", "<div><p id='scope'>First</p><p>Second</p></div>"),
            ("<div><p id='scope'>First<section>Second</section></div>",
             "<div><p id='scope'>First</p><section>Second</section></div>"),
            ("<p id='scope'>First", "<p id='scope'>First</p>"),
        ]:
            with self.subTest(implicit=implicit):
                omitted, text = describe(implicit, source, scope)
                explicit, _ = describe(closed, source, scope)
                self.assertEqual(omitted['sha256'], explicit['sha256'])
                passage = omitted['passages']['scope']
                self.assertEqual(passage, explicit['passages']['scope'])
                self.assertEqual(text[passage['start']:passage['end']], 'First')
                self.assertEqual(passage['sha256'], sha('First'))

    def test_implicit_list_item_boundary_and_repeated_link_labels(self):
        source, scope = 'https://www.w3.org/TR/example/', {'target': ['example.target']}
        omitted, _ = describe('<ul><li id="target">One<li>Two</ul>', source, scope)
        explicit, _ = describe('<ul><li id="target">One</li><li>Two</li></ul>', source, scope)
        self.assertEqual(omitted['passages'], explicit['passages'])
        self.assertEqual(omitted['passages']['target']['sha256'], sha('One'))
        source = 'https://www.w3.org/WAI/ARIA/apg/patterns/'
        old, _ = describe('<a href="first/">Read more</a><a href="second/">Read more</a>', source, {'': []})
        new, _ = describe('<a href="second/">Read more</a><a href="first/">Read more</a>', source, {'': []})
        self.assertEqual(old['links'], new['links'])
        self.assertNotEqual(old['linkAssociations'], new['linkAssociations'])

    def test_changed_registry_requires_complete_current_scope(self):
        url = 'https://www.w3.org/TR/example/'
        accepted = {url: {'locators': {'scope': ['demo']}}}
        inventory = {url: {'scope': {'demo'}, 'new': {'demo'}}}
        baseline = {url: sha('accepted words')}
        with self.assertRaises(ValueError):
            SCAN['validate_changed_scope'](accepted, {}, baseline, {}, inventory)
        SCAN['validate_changed_scope'](accepted, accepted, baseline, baseline, inventory)

    def test_baseline_transitions_require_and_preserve_evidence_bindings(self):
        url = 'https://www.w3.org/TR/example/'
        scope = {'scope': ['example.scope']}
        inventory = {url: scope}
        previous_digest = {url: sha('Previous words')}
        document, _ = describe('<p id="scope">Accepted words</p>', url, scope)
        document['edition'] = 'https://www.w3.org/TR/2024/REC-example-20240101/'
        baseline = {url: document['sha256']}
        binding = {url: {'document': document, 'locators': scope,
                         'origin': {'run': 5, 'attempt': 1, 'revision': 'a' * 40}}}
        old_document, _ = describe('<p id="scope">Previous words</p>', url, scope)
        previous_binding = {url: {**binding[url], 'document': {**old_document, 'edition': document['edition']}}}
        for base, prior, head, current, allowed in [
            (previous_digest, {}, baseline, {}, False),
            (previous_digest, previous_binding, baseline, {}, False),
            (previous_digest, {}, baseline, binding, False),
            (previous_digest, previous_binding, baseline, binding, True),
            (previous_digest, previous_binding, previous_digest, {}, False),
            (previous_digest, {}, previous_digest, {}, True),
            ({}, {}, baseline, {}, False),
            ({}, {}, baseline, binding, True),
        ]:
            with self.subTest(base=base, head=head, was_bound=bool(prior), is_bound=bool(current)):
                SCAN['validate_reviewed_records'](current, head)
                if allowed:
                    SCAN['validate_changed_scope'](current, prior, head, base, inventory)
                else:
                    with self.assertRaisesRegex(ValueError, 'requires (a reviewed evidence binding|historical evidence)'):
                        SCAN['validate_changed_scope'](current, prior, head, base, inventory)

    def test_checked_in_newly_accepted_bindings_cover_the_full_inventory(self):
        baseline = json.loads((ROOT / 'sources/reviewed.json').read_text())
        reviewed = SCAN['reviewed_evidence'](baseline)
        ref = os.environ.get('SOURCE_REVIEW_BASE')
        if not ref:
            return
        commit = subprocess.check_output(
            ['git', 'rev-parse', '--verify', '--end-of-options', f'{ref}^{{commit}}'], cwd=ROOT, text=True).strip()
        previous_baseline = json.loads(subprocess.check_output(
            ['git', 'show', f'{commit}:sources/reviewed.json'], cwd=ROOT))
        registry = 'sources/reviewed-evidence.json'
        exists = subprocess.check_output(['git', 'ls-tree', commit, '--', registry], cwd=ROOT)
        previous = json.loads(subprocess.check_output(['git', 'show', f'{commit}:{registry}'], cwd=ROOT)) if exists else {}
        SCAN['validate_changed_scope'](reviewed, previous, baseline, previous_baseline, SCAN['inventory']('full'))


    def test_omitted_table_cell_end_does_not_capture_the_next_cell(self):
        url = 'https://www.w3.org/TR/example/'
        scope = {'scope': ['example.scope']}
        omitted, _ = describe('<table><tr><td id="scope">First<td>Second</table>', url, scope)
        explicit, _ = describe('<table><tr><td id="scope">First</td><td>Second</td></tr></table>', url, scope)
        self.assertEqual(omitted['passages'], explicit['passages'])
        self.assertEqual(omitted['passages']['scope']['sha256'], sha('First'))

    def test_apg_base_address_changes_actual_destinations(self):
        url = 'https://www.w3.org/WAI/ARIA/apg/patterns/'
        scope = {'': ['example.scope']}
        a, _ = describe('<base href="one/"><a href="#same">Link</a>', url, scope)
        b, _ = describe('<base href="two/"><a href="#same">Link</a>', url, scope)
        self.assertEqual(a['sha256'], b['sha256'])
        self.assertEqual(b['linkAssociations'][0][1], url + 'two/#same')
        self.assertNotEqual(a['linkAssociations'], b['linkAssociations'])

    def test_cannot_remove_both_records_for_a_still_registered_source(self):
        url = 'https://www.w3.org/TR/example/'
        with self.assertRaisesRegex(ValueError, 'Cannot remove the accepted baseline'):
            SCAN['validate_changed_scope']({}, {url: {}}, {}, {url: 'a' * 64}, {url: {'scope': {'example.scope'}}})
        SCAN['validate_changed_scope']({}, {url: {}}, {}, {url: 'a' * 64}, {})


    def test_present_but_ambiguous_locator_is_reported_unavailable(self):
        source = 'https://www.w3.org/WAI/example/'
        scope = {'target': ['example.target']}
        fetch = SCAN['observe'].__globals__
        for html in ['<h2 id="target"></h2><h2>Other</h2>',
                     '<p id="target">First</p><p id="target">Second</p>']:
            with patch.dict(fetch, fetch_html=lambda url: (html, url)):
                row, version, _ = SCAN['observe']((source, scope))
            self.assertEqual(row['missing_anchors'], ['target'])
            self.assertEqual(version['passages'], {})

    def test_redirected_index_resolves_links_from_the_fetched_document(self):
        source = 'https://www.w3.org/WAI/ARIA/apg/patterns/'
        resolved = 'https://www.w3.org/WAI/ARIA/apg/other/'
        html = '<a href="example/">Synthetic example</a>'
        fetch = SCAN['observe'].__globals__
        with patch.dict(fetch, fetch_html=lambda url: (html, resolved)):
            row, version, retained = SCAN['observe']((source, {'': ['example.target']}), True, True)
        self.assertEqual(row['url'], source)
        self.assertEqual(version['links'], [])
        self.assertEqual(version['resolved'], resolved)
        self.assertEqual(retained['resolved'], resolved)
        self.assertEqual(describe(html, source, {'': ['example.target']})[0]['links'], [source + 'example/'])


if __name__ == '__main__':
    unittest.main()
