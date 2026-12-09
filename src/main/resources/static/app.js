const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
const amount=$('loanAmount'), range=$('amountRange');
amount.addEventListener('input',()=>{range.value=Math.min(+range.max,Math.max(+range.min,+amount.value||+range.min));preview();});
range.addEventListener('input',()=>{amount.value=range.value;preview();});
['rate','tenure','income','existingEmi','age','score','workMonths'].forEach(id=>$(id).addEventListener('input',preview));
function calc(){
 const p=+amount.value, annual=+$('rate').value, n=+$('tenure').value, r=annual/1200;
 if(!p||!n||n<1) return null;
 const emi=r===0?p/n:p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
 return {emi,total:emi*n,interest:emi*n-p};
}
function preview(){
 const c=calc(); if(!c)return;
 $('emiValue').innerHTML=`${money(c.emi)}<span> / mo</span>`;
 $('interestValue').textContent=money(c.interest);$('totalValue').textContent=money(c.total);
 const income=+$('income').value, dti=income?((+$('existingEmi').value+c.emi)/income*100):0;
 $('dtiValue').textContent=dti.toFixed(1)+'%';
 const pp=Math.max(0,Math.min(100,c.interest>=0?(+amount.value/c.total*100):100));
 $('principalPct').textContent=pp.toFixed(0)+'%';
 $('principalLegend').textContent=money(+amount.value);$('interestLegend').textContent=money(c.interest);
 $('donut').style.background=`conic-gradient(#176b50 0 ${pp}%,#dce9c9 ${pp}% 100%)`;
}
function buildRows(data){
 $('scheduleBody').innerHTML=data.schedule.map(x=>`<tr><td>${x.month}</td><td>${money(x.openingBalance)}</td><td>${money(x.emi)}</td><td>${money(x.principal)}</td><td>${money(x.interest)}</td><td>${money(x.closingBalance)}</td></tr>`).join('');
 $('scheduleCount').textContent=`${data.schedule.length} monthly instalments`;
 $('downloadCsv').disabled=false;
 window.currentSchedule=data.schedule;
}
$('loanForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const payload={loanAmount:+amount.value,annualInterestRate:+$('rate').value,tenureMonths:+$('tenure').value,monthlyIncome:+$('income').value,existingEmi:+$('existingEmi').value,age:+$('age').value,creditScore:+$('score').value,employmentType:$('employment').value,employmentMonths:+$('workMonths').value};
 try{
  const res=await fetch('/api/loan/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  if(!res.ok) throw new Error(await res.text());
  const data=await res.json();
  $('emiValue').innerHTML=`${money(data.monthlyEmi)}<span> / mo</span>`;
  $('interestValue').textContent=money(data.totalInterest);$('totalValue').textContent=money(data.totalPayment);
  $('dtiValue').textContent=data.debtToIncomePercent.toFixed(1)+'%';
  $('statusTitle').textContent=data.status==='ELIGIBLE'?'Meets sample criteria':'Review recommended';
  $('statusText').textContent=data.summary;
  $('statusBox').style.background=data.status==='ELIGIBLE'?'#f1f7ed':'#fbf5eb';
  $('statusIcon').textContent=data.status==='ELIGIBLE'?'✓':'!';
  $('reasons').innerHTML=data.reasons.map(x=>`• ${x}`).join('<br>');
  const pp=+amount.value/data.totalPayment*100;
  $('principalPct').textContent=pp.toFixed(0)+'%';$('principalLegend').textContent=money(+amount.value);
  $('interestLegend').textContent=money(data.totalInterest);
  $('donut').style.background=`conic-gradient(#176b50 0 ${pp}%,#dce9c9 ${pp}% 100%)`;
  buildRows(data);$('resultCard').scrollIntoView({behavior:'smooth',block:'nearest'});
 }catch(err){$('statusTitle').textContent='Could not calculate';$('statusText').textContent='Start the Java server and refresh the page. '+err.message;$('statusBox').style.background='#fbf1ed';}
});
$('downloadCsv').addEventListener('click',()=>{
 if(!window.currentSchedule)return;
 const rows=[['Month','Opening Balance','EMI','Principal','Interest','Closing Balance'],...window.currentSchedule.map(x=>[x.month,x.openingBalance,x.emi,x.principal,x.interest,x.closingBalance])];
 const csv=rows.map(r=>r.join(',')).join('\n'), blob=new Blob([csv],{type:'text/csv'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='loan-amortization-schedule.csv';a.click();URL.revokeObjectURL(a.href);
});
preview();
