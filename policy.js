/* EscOtter policy lab v0.3. All inputs describe a fictional signing policy.
   No network calls, cryptographic primitives, addresses or private keys. */
(function (root) {
  'use strict'
  const controls = ['signer', 'verifier', 'recovery', 'rollback', 'identified', 'matched', 'reviewed', 'owned']
  const scenarios = [
    [false,false,false,false,true,true,true,true],
    [true,true,false,false,false,true,false,true],
    [true,true,true,true,true,true,true,true]
  ].map(row => Object.freeze(Object.fromEntries(controls.map((key,i)=>[key,row[i]]))))
  function evaluate(policy) {
    if (!policy || typeof policy !== 'object' || Array.isArray(policy) ||
        Object.keys(policy).length !== controls.length ||
        !controls.every(key=>Object.hasOwn(policy,key) && typeof policy[key]==='boolean')) {
      throw new TypeError('Expected exactly eight boolean policy fields.')
    }
    const tests = [
      ['P1',['signer','verifier']],
      ['P2',['signer','verifier','recovery']],
      ['P3',['rollback']],
      ['A1',['identified','matched']],
      ['A2',['reviewed']],
      ['A3',['owned']]
    ].map(([id,keys])=>{
      const missing = keys.filter(k=>!policy[k])
      return {id,pass:missing.length===0,missing}
    })
    return {version:'0.3',scope:'Research evidence and migration declarations only.',
      policy:{...policy},tests,passed:tests.filter(t=>t.pass).length,total:tests.length}
  }
  const lab={evaluate,controls,scenarios}
  if(typeof module!=='undefined' && module.exports) module.exports=lab
  else root.escLab=lab
})(globalThis)
