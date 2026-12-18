/* ESC-R02. Independent signature counts, without messages or transport encoding. */
;(function(root,make) {
  const api=make()
  if(typeof module==='object' && module.exports)module.exports=api
  else root.escSizes=api
})(globalThis,()=>{
  'use strict'
  const formats={
    sol:{chain:'sol',label:'Ed25519',size:64,ref:'https://solana.com/docs/core/transactions'},
    eth:{chain:'eth',label:'ECDSA · r, s, yParity',size:65,ref:'https://eips.ethereum.org/EIPS/eip-2098'},
    compact:{chain:'eth',label:'ERC-2098',size:64,ref:'https://eips.ethereum.org/EIPS/eip-2098'},
    btc:{chain:'btc',label:'BIP 340 · Schnorr',size:64,ref:'https://bips.dev/340/'},
    hash:{chain:'btc',label:'BIP 341 · Schnorr + sighash',size:65,ref:'https://bips.dev/341/'}
  }
  for(const f of Object.values(formats))Object.freeze(f)
  Object.freeze(formats)
  const sizes=Object.freeze({'44':2420,'65':3309})
  const source='https://doi.org/10.6028/NIST.FIPS.204'
  function compute(format,level,count) {
    if(typeof format!=='string'||!Object.hasOwn(formats,format)||typeof level!=='string'||
      !Object.hasOwn(sizes,level)||!Number.isInteger(count)||count<1||count>16)throw RangeError('Choose one listed format, ML-DSA parameter set and 1 to 16 signers.')
    const f=formats[format]
    const base=f.size*count, candidate=sizes[level]*count
    return {model:'ESC-R02/1',format,level,count,network:f.chain,baseline:f.label,postQuantum:'ML-DSA-'+level,
      perSigner:{original:f.size,postQuantum:sizes[level]},
      bytes:{original:base,postQuantum:candidate,difference:candidate-base,both:base+candidate},
      scope:'Encoded signatures only. Excludes public keys, messages, transaction framing, aggregation, fees and chain support.',
      sources:[f.ref,source]}
  }
  function checkRun(r){
    const known=[['Ed25519',64],['ML-DSA-44',2420],['ML-DSA-65',3309]]
    return r?.schema==='escotter-benchmark/1' && Array.isArray(r.results)&&r.results.length===known.length&&
      known.every(([name,size],i)=>{
        const a=r.results[i]
        return a?.name===name&&a.signatureBytes===size&&a.allValid===true&&a.alteredMessageRejected===true
      })
  }
  return Object.freeze({formats,sizes,compute,checkRun})
})
