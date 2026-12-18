/* R01. Aggregate only the declared performance and verification fields. */
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const sizes = [32,128,1024]
const modes = [['Ed25519',32,64],['ML-DSA-44',1312,2420],['ML-DSA-65',1952,3309]]
const sorted = a => [...a].sort((x,y)=>x-y)
function checkReport(r) {
  assert.equal(r.schema,'escotter-benchmark/1')
  assert(sizes.includes(r.messageBytes))
  assert.equal(r.batches,9)
  assert.equal(r.batchSize,4)
  assert.equal(r.operationsPerPhase,36)
  assert.deepEqual(r.versions,{'@noble/curves':'2.5.0','@noble/post-quantum':'0.8.0'})
  assert.equal(r.results.length,3)
  for (const [i,t] of r.results.entries()) {
    assert.deepEqual([t.name,t.publicKeyBytes,t.signatureBytes],modes[i])
    assert(t.allValid===true && t.alteredMessageRejected===true)
    for (const m of [t.signMs,t.verifyMs]) {
      assert.equal(m.batchMeans.length,9)
      assert(m.batchMeans.every(x=>Number.isFinite(x)&&x>=0))
      assert.equal(m.median,sorted(m.batchMeans)[4])
    }
  }
}
function summarize(data){
  assert.equal(data.id,'ESC-R01')
  assert.equal(data.samples.length,18)
  const out=[]
  for(const {report} of data.samples)checkReport(report)
  for(const engine of ['chrome','node'])for(const size of sizes) {
    const selected=data.samples.filter(x=>x.engine===engine&&x.report.messageBytes===size)
    assert.deepEqual(sorted(selected.map(s=>s.round)),[1,2,3])
    for (const [i,[name]] of modes.entries()){
      const summary=k=>sorted(selected.map(s=>s.report.results[i][k].median)).map(v=>Number(v.toFixed(4)))
      out.push({engine,size,name,sign:summary('signMs'),verify:summary('verifyMs')})
    }
  }
  return out
}
if(require.main===module){
  const data=JSON.parse(fs.readFileSync(__dirname+'/run-01.json'))
  const rows=summarize(data)
  assert.equal(createHash('sha256').update(fs.readFileSync(__dirname+'/run-01.json')).digest('hex'),'32b8f42c0faf40aba69f3018816d6689b73a1c3550a35af2f6b74beee302ef8f')
  if (fs.existsSync(__dirname+'/signature-worker.js'))assert.equal(createHash('sha256').update(fs.readFileSync(__dirname+'/signature-worker.js')).digest('hex'),data.workerDigest)
  for(const tweak of [d=>d.samples.pop(),d=>d.samples.push(d.samples[0]),d=>d.samples[0].round=3,d=>d.samples[0].report.results[0].signMs.median+=1,d=>d.samples[3].report.results[1].alteredMessageRejected=false]){
    let test=structuredClone(data);tweak(test);assert.throws(()=>summarize(test))
  }
  if(process.argv.includes('--json'))console.log(JSON.stringify(rows))
  else console.table(rows.map(({engine,size,name,sign,verify})=>({engine,size,name,signMs:sign[1],verifyMs:verify[1]})))
}
module.exports={checkReport,summarize}
