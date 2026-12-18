import { compare } from './benchmark.mjs'
import audit from './report.cjs'
const samples = []
for(let round=1;round<=3;round++)for(const messageBytes of [32,128,1024]){
  const report = compare({messageBytes,batches:9})
  audit.checkReport(report)
  samples.push({engine:'node',round,report})
}
console.log(JSON.stringify({id:'ESC-R01-repeat',node:process.version,samples},null,2))
