/* ESC-R01. Browser and Node share the same validation and aggregation rules. */
;(function(root,make){
  const api=make()
  if(typeof module==='object' && module.exports) module.exports=api
  else root.EscReproduction=api
})(globalThis,function(){
  'use strict'
  const sizes=[32,128,1024]
  const modes=[['Ed25519',32,64],['ML-DSA-44',1312,2420],['ML-DSA-65',1952,3309]]
  const schedule=Array.from({length:9},(_,i)=>({round:Math.floor(i/3)+1,bytes:sizes[i%3]}))
  const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]
  const must=(test,reason)=>{if(!test)throw Error(reason)}
  function timing(t){
    const values=t?.batchMeans
    must(Array.isArray(values)&&values.length===9&&values.every(n=>Number.isFinite(n)&&n>=0&&n<=90000),'timing')
    must(median(values)===t.median,'median')
    return {median:t.median,batchMeans:values.slice()}
  }
  // Copy only expected non-secret fields, never arbitrary values from an import.
  function clean(r,bytes){
    must(sizes.includes(bytes)&&r?.schema==='escotter-benchmark/1'&&r.messageBytes===bytes&&r.batchSize===4&&r.batches===9&&r.operationsPerPhase===36,'protocol')
    const versions={'@noble/curves':'2.5.0','@noble/post-quantum':'0.8.0'}
    must(Object.keys(versions).every(k=>r.versions?.[k]===versions[k]),'version')
    must(Array.isArray(r.results)&&r.results.length===3,'algorithms')
    const results=modes.map(([name,publicKeyBytes,signatureBytes],i)=>{
      const a=r.results[i]
      must(a?.name===name&&a.signatureBytes===signatureBytes&&a.publicKeyBytes===publicKeyBytes,'size')
      must(a.allValid===true&&a.alteredMessageRejected===true,'self-check')
      return {name,publicKeyBytes,signatureBytes,allValid:true,alteredMessageRejected:true,
        signMs:timing(a.signMs),verifyMs:timing(a.verifyMs)}
    })
    return {schema:'escotter-benchmark/1',versions,messageBytes:bytes,batches:9,batchSize:4,operationsPerPhase:36,results}
  }
  function parse(data){
    must(data?.id==='ESC-R01-repeat'&&Array.isArray(data.samples)&&data.samples.length===9,'incomplete')
    const engine=data.samples[0]?.engine
    must(['node','browser'].includes(engine),'runtime')
    const samples=schedule.map(({round,bytes},i)=>{
      const sample=data.samples[i]
      must(sample?.engine===engine&&sample.round===round,'sequence')
      return {engine,round,report:clean(sample.report,bytes)}
    })
    const batch={id:'ESC-R01-repeat',samples}
    const rows=sizes.flatMap(bytes=>modes.map(([name,,signatureBytes],i)=>{
      const trio=samples.filter(s=>s.report.messageBytes===bytes)
      const middle=k=>median(trio.map(s=>s.report.results[i][k].median))
      return {bytes,name,signatureBytes,sign:middle('signMs'),verify:middle('verifyMs')}
    }))
    return {batch,rows,engine}
  }
  function format(n){return n<.001?'<0.001':n.toFixed(3)}
  function draft(batch){
    const {engine,rows}=parse(batch)
    return [
      'ESC-R01 / volunteer reproduction',
      'Reference source 9784058f899fc448e40a292e6fa931b2e1f6a24f',
      'Runtime '+(engine==='browser'?'browser':'Node.js')+' [add family and major version]',
      '3 rounds of 32, 128 and 1024 B. Each run has 9 batches of 4 operations per phase.',
      '27/27 algorithm checks reported an original accepted and an altered message rejected.',
      'Median of three run medians, in ms. Each run uses the median of its batch averages.',
      '',
      'Message B | Algorithm | Signature B | Sign ms | Verify ms',
      '---|---|---|---|---',
      ...rows.map(r=>[r.bytes,r.name,r.signatureBytes,format(r.sign),format(r.verify)].join(' | ')),
      '',
      'Differences, limitations or failed attempts [describe]',
      'Role in the original experiment and conflicts [disclose]',
      'Public credit and link permission [yes/no]',
      'These self-reported measurements have not been independently checked.'
    ].join('\n')
  }
  return {schedule,clean,parse,draft,format}
})
