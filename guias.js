'use strict';
const panel=document.querySelector('[data-unit]');
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:5});
const percent=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%';
function read(s){
  const text=s.trim();
  if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(text))return Number(text.replace(/\./g,'').replace(',','.'));
  return /^\d+([.,]\d+)?$/.test(text)?Number(text.replace(',','.')):NaN;
}
function calculate(){
  const output=panel.querySelector('output');
  const packs=Array.from(panel.querySelectorAll('fieldset'),f=>Array.from(f.querySelectorAll('input'),i=>read(i.value)));
  if(packs.some(([p,q,m=1])=>![p,q,m].every(n=>n>0&&n<=1e9)||p<0.01||Math.abs(p*100-Math.round(p*100))>0.0001||
     (['m','unidade','lavagem'].includes(panel.dataset.unit)&&!Number.isInteger(q)))){
    output.textContent='Confira os valores. Use preços em centavos, medidas positivas e contagens inteiras.';return;
  }
  const [a,b]=packs.map(([p,q,m=1])=>p*panel.dataset.factor/(q*m));
  const change=panel.dataset.change==='true';
  const rate=n=>(n<0.00001?'menos de R$ 0,00001':money.format(n))+'/'+panel.dataset.unit;
  const equal=Math.abs(a-b)<1e-10*Math.max(a,b);
  const delta=n=>(n>0?'+':'')+percent(n);
  const result=change?'Quantidade '+delta(100*(packs[1][1]/packs[0][1]-1))+' · Preço por medida '+delta(100*(b/a-1)):
    equal?'Mesmo preço por medida.':'Opção '+(a<b?'A':'B')+' custa '+percent(100*(1-Math.min(a,b)/Math.max(a,b)))+' menos por medida.';
  output.textContent=(change?'Antes ':'A ')+rate(a)+'  ·  '+(change?'Agora ':'B ')+rate(b)+'\n'+result;
}
panel.addEventListener('input',calculate);
calculate();
