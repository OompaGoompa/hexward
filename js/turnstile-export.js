/* Python source is generated only from validated expressions and the
   lab's own fixed field names and booleans. Never include the profile. */
window.TurnstileExport = (function(){
  'use strict';
  function python(r){
    const T=Turnstile,c=T.spec(r),result=T.results(r);
    if(result.error)return null;
    const bool=b=>b?'True':'False';
    const args=n=>Object.values(T.sample(r,n)).map(bool).join(', ');
    const own=result.tests.map(t=>`    def test_my_case_${t.n}(self):
        self.assertEqual(${c.name}(${args(t.n)}), ${bool(t.allow)})`);
    const expected=result.rows.map(row=>`    ((${args(row.n)}), ${bool(row.expected)}),`);
    return `"""Hexward Turnstile | ${c.title} | Python 3.8+
Run this file with Python. The first function is your editable draft.
Inputs stand for trusted server decisions in this offline exercise.
No requests, personal data, session handling or live service are involved.

${c.brief}
"""
import unittest


def ${c.name}(${c.fields.join(', ')}):
    return ${r.code.trim()}


# Expected outcomes come from the release requirements, not the draft.
CASES = [
${expected.join('\n')}
]


class BookingTests(unittest.TestCase):
    def test_release_requirements(self):
        for flags, expected in CASES:
            with self.subTest(flags=flags):
                self.assertEqual(${c.name}(*flags), expected)
${own.length?'\n'+own.join('\n\n')+'\n':''}

if __name__ == "__main__":
    unittest.main(verbosity=2)
`;
  }
  return {python};
})();
