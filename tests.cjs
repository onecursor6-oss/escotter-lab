const {evaluate,controls,scenarios}=require('./policy.js')
const assert=require('node:assert/strict')
assert.deepEqual(scenarios.map(x=>evaluate(x).passed),[3,2,6])
for (let mask=0;mask<256;mask++) {
  const input=Object.fromEntries(controls.map((field,i)=>[field,!!(mask&(1<<i))]))
  const result=evaluate(input)
  const expected=[3,7,8,48,64,128].map(required=>(mask & required)===required)
  assert.deepEqual(result.tests.map(t=>t.pass),expected)
  assert.equal(result.passed,expected.filter(Boolean).length)
  for (const t of result.tests) assert.ok(t.missing.every(k=>input[k]===false))
}
for(const malformed of [null,[],{},true,{...scenarios[0],metadata:1},{...scenarios[0],identified:'yes'}])
  assert.throws(()=>evaluate(malformed),TypeError)
console.log('Passed all 256 control combinations, 3 presets and 6 invalid inputs.')
const {review,reports}=require('./evidence.js')
assert.deepEqual(reports.map(review),['limited','different','unconfirmed','product','review'])
for (const x of [null,[],{},['a',null,'b']]) assert.equal(review(x),'unknown')
console.log('Five evidence cases and four invalid reports passed.')
const fs=require('node:fs')
for(const file of ['quiz.html','quiz-ko.html']){
 const path=fs.existsSync(file)?file:'public/'+file
 const html=fs.readFileSync(path,'utf8')
 assert.deepEqual(Array.from(html.matchAll(/data-answer="(\d)"/g),m=>Number(m[1])),[1,2,0,1,2])
 assert.equal((html.match(/class="option"/g)||[]).length,15)
}
console.log('Two quiz templates verified.')
