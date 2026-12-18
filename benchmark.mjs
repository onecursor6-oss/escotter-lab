/** EscOtter 0.4 — public test data and ephemeral in-memory keys only. */
import { ed25519 } from '@noble/curves/ed25519.js'
import { ml_dsa44, ml_dsa65 } from '@noble/post-quantum/ml-dsa.js'
const choices = [['Ed25519', ed25519, 32, 64], ['ML-DSA-44', ml_dsa44, 1312, 2420], ['ML-DSA-65', ml_dsa65, 1952, 3309]]
const batchSize = 4
function stats(list) {
  const times = [...list].sort((a,b) => a-b)
  return { median: times[(times.length-1)/2], batchMeans: list }
}
function measure([name, alg, pk, bytes], msg, batches) {
  const changed = msg.slice()
  changed[0] ^= 1
  const { publicKey, secretKey } = alg.keygen()
  try {
    let sig = alg.sign(msg, secretKey)
    if (publicKey.length !== pk || sig.length !== bytes ||
        !alg.verify(sig, msg, publicKey) || alg.verify(sig, changed, publicKey))
      throw new Error('Self-check failed')
    const signMs = [], verifyMs = [], signatures = new Array(batchSize)
    for(let r = 0; r < batches; r++) {
      const start = performance.now()
      for(let j = 0; j < batchSize; j++) signatures[j] = alg.sign(msg, secretKey)
      const afterSigning = performance.now()
      for(const s of signatures) if(!alg.verify(s, msg, publicKey)) throw new Error('Unexpected result')
      const end = performance.now()
      signMs.push((afterSigning - start)/batchSize)
      verifyMs.push((end - afterSigning)/batchSize)
    }
    return { name, publicKeyBytes: publicKey.length, signatureBytes: sig.length,
      signMs: stats(signMs), verifyMs: stats(verifyMs), allValid: true, alteredMessageRejected: true }
  } finally { secretKey.fill(0) }
}
export function compare({messageBytes = 128, batches = 9} = {}, progress = ()=>{}) {
  if (![32,128,1024].includes(messageBytes) || ![3,9,21].includes(batches)) throw new RangeError('Use a listed preset')
  const msg = Uint8Array.from({length:messageBytes},(_,i) => i%256)
  const results = choices.map((choice,i) => {
    progress({index:i, name:choice[0]})
    return measure(choice,msg,batches)
  })
  return { schema:'escotter-benchmark/1', versions:{'@noble/curves':'2.5.0','@noble/post-quantum':'0.8.0'},
    messageBytes, batches, batchSize, operationsPerPhase: batches*batchSize, results }
}
