'use strict'
const A=require('node:assert/strict')
const {parse,draft,clean}=require('./reproduction.js')
const source=require('./run-01.json')
const {summarize}=require('./report.cjs')
const original=summarize(source)
let checks=0
for(const engine of ['chrome','node']){
  const batch={id:'ESC-R01-repeat',samples:structuredClone(source.samples.filter(s=>s.engine===engine))}
  for(const sample of batch.samples) sample.engine=engine==='chrome'?'browser':'node'
  const parsed=parse(batch)
  A.equal(parsed.rows.length,9)
  for(const row of parsed.rows){
    const ref=original.find(r=>r.engine===engine&&r.size===row.bytes&&r.name===row.name)
    for(const k of ['sign','verify'])A.equal(Number(row[k].toFixed(4)),ref[k][1])
    checks++
  }
  for(const edit of [
    d=>d.id='other',d=>d.samples.pop(),d=>d.samples.push(d.samples[0]),d=>d.samples.reverse(),
    d=>d.samples[1].round=2,d=>d.samples[0].engine='unknown',d=>d.samples[3].engine='bad',
    d=>d.samples[0].report.batches=3,d=>d.samples[2].report.messageBytes=128,
    d=>d.samples[0].report.versions['@noble/curves']='x',d=>d.samples[1].report.results.pop(),
    d=>d.samples[4].report.results[0].signatureBytes++,d=>d.samples[5].report.results[1].allValid=false,
    d=>d.samples[5].report.results[1].alteredMessageRejected=false,
    d=>d.samples[0].report.results[1].signMs.batchMeans[5]=NaN,
    d=>d.samples[0].report.results[1].signMs.batchMeans[0]=-1,
    d=>d.samples[6].report.results[0].verifyMs.batchMeans.pop(),
    d=>d.samples[7].report.results[2].verifyMs.median+=1
  ]){
    const altered=structuredClone(batch)
    edit(altered)
    A.throws(()=>parse(altered))
    checks++
  }
  const r=batch.samples[0].report
  batch.device='DO_NOT_COPY'
  r.versions.environment='DO_NOT_COPY'
  r.results[0].secret='DO_NOT_COPY'
  r.results[1].signMs.meta='DO_NOT_COPY'
  for(const value of [JSON.stringify(clean(r,32)),JSON.stringify(parse(batch)),draft(batch)]){
    A(!value.includes('DO_NOT_COPY'));checks++
  }
  A.match(draft(batch),/27\/27/)
  A.deepEqual(parse(parsed.batch),parsed)
}
console.log(checks+' reproduction checks passed, including clean exports and rejected malformed reports.')
