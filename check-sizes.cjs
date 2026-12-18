'use strict'
const assert=require('node:assert/strict')
const {compute,checkRun}=require('./sizes.js')
const samples=require('./run-01.json').samples
assert.equal(samples.length,18)
for(const sample of samples)assert.ok(checkRun(sample.report))
for(const bad of [null,{},[],{results:null}, {schema:'escotter-benchmark/1',results:[]}])assert.equal(checkRun(bad),false)
for(const patch of [{signatureBytes:1},{name:'unexpected'},{alteredMessageRejected:false},{allValid:false}]){
  const r=structuredClone(samples[0].report)
  Object.assign(r.results[1],patch)
  assert.equal(checkRun(r),false)
}
let checked=0
for(const [format,bytes] of Object.entries({sol:64,eth:65,compact:64,btc:64,hash:65})){
  for(const [level,candidate] of Object.entries({'44':2420,'65':3309})){
    for(let count=1;count<=16;count++){
      const r=compute(format,level,count)
      assert.equal(r.network,({compact:'eth',hash:'btc'})[format]||format)
      assert.deepEqual(r.bytes,{original:bytes*count,postQuantum:candidate*count,
        difference:(candidate-bytes)*count,both:(candidate+bytes)*count})
      checked++
    }
  }
}
for(const c of [0,17,-1,1.5,NaN,Infinity,{},null,'1'])assert.throws(()=>compute('btc','44',c),RangeError)
for(const f of ['invalid','__proto__',null,'toString',['eth'],true])assert.throws(()=>compute(f,'65',1),RangeError)
for(const level of [44,'87',null,'constructor',false])assert.throws(()=>compute('sol',level,1),RangeError)
console.log('ESC-R02 · '+checked+' settings and '+samples.length+' archived comparisons passed. Invalid inputs rejected.')
