import json
from pathlib import Path
import runpy
import unittest

SCAN = runpy.run_path(str(Path(__file__).with_name('source-scan.py')))
DocumentText = SCAN['DocumentText']
ROOT = SCAN['ROOT']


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


if __name__ == '__main__':
    unittest.main()
