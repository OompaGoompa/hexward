/* Only fixed menu clauses and synthetic table rows enter the export. */
window.HighriseExport = (function(){
  'use strict';
  const H=Highrise;
  function python(i,r){
    const query=H.sql(r);
    if(!query)return null;
    const samples=[false,true].map(exam=>{
      const {items,reviews}=H.data(i,r.alt,exam);
      return {items:items.map(Object.values),reviews:reviews.map(Object.values),expected:H.evaluate(i,r,exam).expected};
    });
    return `"""Highrise | ${H.cases[i].name} | Python 3.8+
${H.cases[i].brief}
Edit QUERY, then run python review.py to compare both sets of IDs.
This exercise creates an in-memory SQLite database with fictional data.
"""
import json
import sqlite3

QUERY = """${query}"""

SETS = ${JSON.stringify(samples,null,1)}


def review(dataset, query=QUERY):
    db = sqlite3.connect(":memory:")
    try:
        db.execute("""CREATE TABLE items (
            id INTEGER PRIMARY KEY, desk TEXT, active INTEGER,
            critical INTEGER, limit_days INTEGER)""")
        db.execute("""CREATE TABLE reviews (
            item_id INTEGER PRIMARY KEY, desk TEXT, age_days INTEGER, ok INTEGER)""")
        db.executemany("INSERT INTO items VALUES (?,?,?,?,?)", dataset["items"])
        db.executemany("INSERT INTO reviews VALUES (?,?,?,?)", dataset["reviews"])
        return [row[0] for row in db.execute(query)]
    finally:
        db.close()


if __name__ == "__main__":
    passed = True
    for name, data in zip(("sample", "exam"), SETS):
        ids = review(data)
        expected = data["expected"]
        passed = passed and ids == expected
        print(json.dumps(dict(dataset=name, ids=ids, expected=expected)))
    raise SystemExit(0 if passed else 1)
`;
  }
  function report(s){
    if(!H.count(s))return null;
    return ['HEXWARD / HIGHRISE / PRACTICE RECORD',...H.training(s),
      'Team · '+s.team.map(n=>H.crew[n].name).join(', '),
      ...s.wins.flatMap((w,i)=>w?['',H.cases[i].name+' · '+w.score+'/3 stars',
        'Reviewed with '+H.crew[w.reviewer].name+' · 8 sample and 24 assessment items',
        H.cases[i].brief,H.sql(w),'Sample IDs · '+H.evaluate(i,w).ids.join(', '),
        'Handoff · '+H.cases[i].options[0]]:[]),
      '','Fictional exercises. Titles are in-game achievements only.',''].join('\n');
  }
  return {python,report};
})();
