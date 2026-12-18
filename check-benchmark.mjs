import assert from 'node:assert/strict'
import {compare} from './benchmark.mjs'
for (const messageBytes of [32,128,1024]) {
  const progress = []
  const data=compare({messageBytes,batches:3}, event => progress.push(event.name))
  assert.deepEqual(progress,['Ed25519','ML-DSA-44','ML-DSA-65'])
  assert.deepEqual(data.results.map(r=>[r.publicKeyBytes,r.signatureBytes]),[[32,64],[1312,2420],[1952,3309]])
  assert.equal(data.operationsPerPhase,12)
  for (const row of data.results) {
    assert(row.allValid && row.alteredMessageRejected)
    for (const t of [row.signMs,row.verifyMs]) {
      assert.equal(t.batchMeans.length,3)
      assert(t.batchMeans.every(x=>Number.isFinite(x)&&x>=0))
      assert.equal(t.median,[...t.batchMeans].sort((a,b)=>a-b)[1])
    }
  }
  assert(!/secretKey|privateKey|userAgent|publicKey"|signature"/.test(JSON.stringify(data)))
}
for(const bad of [{messageBytes:0},{messageBytes:'128'},{batches:4},{batches:1000}])assert.throws(()=>compare(bad),RangeError)
console.log('3 message sizes, 3 algorithms, altered messages, medians and input limits passed.')
