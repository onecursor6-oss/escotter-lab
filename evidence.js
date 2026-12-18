/* EscOtter 0.3. Classifies a public claim's scope. No cryptographic analysis. */
(function(root){
 'use strict'
 const reports=[
  ['Toy model','Independent','Reduced design','축소 모형','독립 검토','축소된 설계'],
  ['Candidate','Independent','Other design','후보 설계','독립 검토','다른 설계'],
  ['Same version','Authors only','Full design','같은 버전','저자만 검토','전체 설계'],
  ['Same version','Independent','Implementation','같은 버전','독립 검토','구현 문제'],
  ['Same version','Independent','Full design','같은 버전','독립 검토','전체 설계']
 ]
 function review(row){
   if(!Array.isArray(row)||row.length<3||row.slice(0,3).some(v=>typeof v!=='string'||!v.trim()))return 'unknown'
   if(row[2]==='Implementation')return 'product'
   if(row[2]==='Reduced design')return 'limited'
   if(row[0]!=='Same version'||row[2]!=='Full design')return 'different'
   if(row[1]!=='Independent')return 'unconfirmed'
   return 'review'
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={review,reports};return}
 const ko=document.documentElement.lang==='ko'
 const notes={
  limited:['Limited scope. Results on a smaller model do not establish a break of the full design.','제한적 근거입니다. 축소 모형의 결과로 전체 설계가 깨졌다고 판단할 수 없습니다.'],
  different:['Different design. Check which algorithm the wallet actually uses before drawing conclusions.','다른 설계입니다. 지갑이 실제로 사용하는 알고리즘부터 확인하세요.'],
  unconfirmed:['Pending independent review. Record the claim and wait for corroboration.','독립 검토 전입니다. 주장을 기록하고 추가 검증을 기다리세요.'],
  product:['Implementation issue. Check the vendor advisory for the affected product and version.','구현상 문제입니다. 제품과 버전에 해당하는 제조사의 보안 공지를 확인하세요.'],
  review:['Refer to a cryptographer for review. Matching scope alone cannot establish a practical wallet compromise.','암호 전문가의 검토가 필요합니다. 범위가 같다는 사실만으로 실제 지갑 침해를 입증할 수 없습니다.']
 }
 const buttons=[...document.querySelectorAll('[data-study]')]
 function show(i){
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   const row=reports[i]
   for(let j=0;j<3;j++)document.getElementById('row'+j).textContent=row[j+(ko?3:0)]
   const out=document.getElementById('decision')
   out.textContent=notes[review(row)][Number(ko)]
   out.dataset.result=review(row)
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(i));show(0)
})(globalThis)
