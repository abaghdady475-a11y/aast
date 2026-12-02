// Pages only contain some of the elements render() fills; missing ones get a harmless stub.
const _get=document.getElementById.bind(document);
document.getElementById=id=>_get(id)||{style:{},classList:{add(){},remove(){},toggle(){}}};

const initial = {
 accounts:[{id:'ACC-001',name:'Main Operating Account',type:'Bank',balance:182450,currency:'USD'},{id:'ACC-002',name:'Petty Cash',type:'Cash',balance:12110,currency:'USD'},{id:'ACC-003',name:'Trade Settlement',type:'Bank',balance:54000,currency:'USD'}],
 transactions:[
 {id:'TRX-1048',description:'Export payment — Nile Foods',category:'Revenue',type:'income',method:'bank_transfer',date:'2026-11-09',amount:18400},
 {id:'TRX-1047',description:'Freight and customs charges',category:'Logistics',type:'expense',method:'bank_transfer',date:'2026-11-08',amount:4250},
 {id:'TRX-1046',description:'Warehouse operating costs',category:'Operations',type:'expense',method:'bank_transfer',date:'2026-11-07',amount:2180},
 {id:'TRX-1045',description:'Client settlement — East Africa',category:'Revenue',type:'income',method:'bank_transfer',date:'2026-11-05',amount:12600},
 {id:'TRX-1044',description:'Office supplies',category:'Administration',type:'expense',method:'cash',date:'2026-11-04',amount:340}
 ],
 trades:[
 {id:'TRD-2026-018',client:'Nile Foods Ltd.',type:'Export',date:'2026-11-08',value:28400,status:'In progress'},
 {id:'TRD-2026-017',client:'Kigali Industrial Co.',type:'Import',date:'2026-11-06',value:19600,status:'Confirmed'},
 {id:'TRD-2026-016',client:'Lagos Commodities',type:'Export',date:'2026-11-02',value:41200,status:'Completed'}
 ],
 shipments:[
 {id:'SHP-8841',trade:'TRD-2026-018',origin:'Alexandria, EG',destination:'Lagos, NG',eta:'2026-11-18',status:'In transit'},
 {id:'SHP-8838',trade:'TRD-2026-017',origin:'Mombasa, KE',destination:'Cairo, EG',eta:'2026-11-15',status:'Processing'},
 {id:'SHP-8829',trade:'TRD-2026-016',origin:'Damietta, EG',destination:'Kigali, RW',eta:'2026-11-12',status:'Delivered'}
 ],
 assets:[
 {id:'AST-001',name:'Warehouse facility',type:'Property',purchase:95000,current:112000},
 {id:'AST-002',name:'Delivery vehicles',type:'Vehicles',purchase:42000,current:36500},
 {id:'AST-003',name:'Industrial equipment',type:'Equipment',purchase:28000,current:31500}
 ]
};
let db=load();
function load(){try{return JSON.parse(localStorage.getItem('finora_db'))||structuredClone(initial)}catch(e){return JSON.parse(JSON.stringify(initial))}}
function save(){localStorage.setItem('finora_db',JSON.stringify(db));render()}
function money(n){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n)}
function statusPill(s){let c=s==='Delivered'||s==='Completed'?'green':s==='In transit'||s==='In progress'?'blue':s==='Processing'||s==='Confirmed'?'amber':'red';return `<span class="pill ${c}">${s}</span>`}
function navigate(page){location.href=(page==='dashboard'?'/':'/'+page+'.html')}
document.querySelectorAll('.nav button[data-page]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.page)));
document.getElementById('mobilemenu').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
function toast(msg){let t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function rows(items,fn){return items.length?items.map(fn).join(''):'<tr><td colspan="8" class="empty">No records yet.</td></tr>'}
function render(){
 const income=db.transactions.filter(x=>x.type==='income').reduce((a,x)=>a+Number(x.amount),0),expense=db.transactions.filter(x=>x.type==='expense').reduce((a,x)=>a+Number(x.amount),0),balance=db.accounts.reduce((a,x)=>a+Number(x.balance),0);
 document.getElementById('totalBalance').textContent=money(balance);document.getElementById('totalRevenue').textContent=money(income);document.getElementById('totalExpenses').textContent=money(expense);document.getElementById('activeShipments').textContent=db.shipments.filter(x=>x.status!=='Delivered').length;
 document.getElementById('recentRows').innerHTML=rows(db.transactions.slice(0,5),x=>`<tr><td class="primary">${x.id}</td><td>${x.description}</td><td>${x.category||'—'}</td><td>${x.date}</td><td class="${x.type==='income'?'delta':'delta negative'}">${x.type==='income'?'+':'−'}${money(x.amount)}</td><td>${statusPill('Recorded')}</td></tr>`);
 document.getElementById('transactionsRows').innerHTML=rows(db.transactions,x=>`<tr><td class="primary">${x.id}</td><td>${x.description}</td><td>${statusPill(x.type)}</td><td>${(x.method||'—').replace('_',' ')}</td><td>${x.date}</td><td class="primary">${money(x.amount)}</td></tr>`);
 document.getElementById('transactionCount').textContent=db.transactions.length+' records';
 document.getElementById('accountCards').innerHTML=db.accounts.map(x=>`<div class="card"><div class="stathead">${x.type} account <span class="staticon">▣</span></div><div class="value">${money(x.balance)}</div><div class="sub">${x.name}</div></div>`).join('');
 document.getElementById('tradesRows').innerHTML=rows(db.trades,x=>`<tr><td class="primary">${x.id}</td><td>${x.client}</td><td>${x.type}</td><td>${x.date}</td><td class="primary">${money(x.value)}</td><td>${statusPill(x.status)}</td></tr>`);
 document.getElementById('shipmentsRows').innerHTML=rows(db.shipments,x=>`<tr><td class="primary">${x.id}</td><td>${x.trade}</td><td>${x.origin}</td><td>${x.destination}</td><td>${x.eta}</td><td>${statusPill(x.status)}</td><td><select aria-label="Update shipment status" onchange="updateShipment('${x.id}',this.value)" style="padding:6px;border:1px solid #e1e6ef;border-radius:7px"><option ${x.status==='Processing'?'selected':''}>Processing</option><option ${x.status==='In transit'?'selected':''}>In transit</option><option ${x.status==='Delivered'?'selected':''}>Delivered</option><option ${x.status==='Delayed'?'selected':''}>Delayed</option></select></td></tr>`);
 document.getElementById('assetsRows').innerHTML=rows(db.assets,x=>{let change=(x.current-x.purchase)/x.purchase*100;return `<tr><td class="primary">${x.name}</td><td>${x.type}</td><td>${money(x.purchase)}</td><td class="primary">${money(x.current)}</td><td class="${change>=0?'delta':'delta negative'}">${change>=0?'+':''}${change.toFixed(1)}%</td></tr>`});
 document.getElementById('assetCards').innerHTML=`<div class="card"><div class="stathead">Total asset value</div><div class="value">${money(db.assets.reduce((a,x)=>a+x.current,0))}</div><div class="sub">Current valuation</div></div><div class="card"><div class="stathead">Acquisition value</div><div class="value">${money(db.assets.reduce((a,x)=>a+x.purchase,0))}</div><div class="sub">Original purchase value</div></div>`;
 document.getElementById('dashboardShipments').innerHTML=db.shipments.slice(0,3).map(x=>`<div class="shiprow"><div><div class="shipname">${x.id} · ${x.destination}</div><div class="shipmeta">${x.origin} → ${x.destination}</div></div>${statusPill(x.status)}</div>`).join('');
 document.getElementById('dashboardAssets').innerHTML=db.assets.slice(0,3).map(x=>`<div class="shiprow"><div><div class="shipname">${x.name}</div><div class="shipmeta">${x.type}</div></div><strong>${money(x.current)}</strong></div>`).join('');
 document.getElementById('reportCards').innerHTML=[['Revenue',income],['Expenses',expense],['Net cash flow',income-expense],['Asset value',db.assets.reduce((a,x)=>a+x.current,0)]].map(x=>`<div class="card"><div class="stathead">${x[0]}</div><div class="value">${money(x[1])}</div></div>`).join('');
 document.getElementById('reportSummary').innerHTML=`<p><strong>${db.transactions.length}</strong> financial transactions recorded.</p><p>Total recorded revenue: <strong>${money(income)}</strong></p><p>Total recorded expenses: <strong>${money(expense)}</strong></p><p>Net recorded cash flow: <strong>${money(income-expense)}</strong></p><p class="sub">Figures are calculated from the records currently stored in this browser.</p>`;
 const vals=[38,54,46,70,58,86],chart=document.getElementById('cashchart');chart.innerHTML=vals.map((v,i)=>`<div class="bargrp"><div class="bar" style="height:${v}%"></div><div class="bar alt" style="height:${Math.max(8,v-20)}%"></div><span class="month">${['Jun','Jul','Aug','Sep','Oct','Nov'][i]}</span></div>`).join('');
}
function updateShipment(id,status){let x=db.shipments.find(x=>x.id===id);if(x){x.status=status;save();toast('Shipment status updated')}}
const forms={
 transaction:{title:'Add transaction',fields:[['description','Description','text',true],['amount','Amount (USD)','number',true],['type','Transaction type','select',true,['income','expense']],['category','Category','text',false],['method','Payment method','select',true,['cash','credit_card','bank_transfer']],['date','Transaction date','date',true]]},
 account:{title:'Add account',fields:[['name','Account name','text',true],['type','Account type','select',true,['Bank','Cash','Credit']],['balance','Opening balance (USD)','number',true],['currency','Currency','text',true]]},
 trade:{title:'Add trade',fields:[['client','Client name','text',true],['type','Trade type','select',true,['Import','Export']],['date','Trade date','date',true],['value','Trade value (USD)','number',true],['status','Trade status','select',true,['Draft','Confirmed','In progress','Completed']]]},
 shipment:{title:'Add shipment',fields:[['trade','Trade reference','text',true],['origin','Origin','text',true],['destination','Destination','text',true],['eta','Estimated arrival','date',true],['status','Shipment status','select',true,['Processing','In transit','Delivered','Delayed']]]},
 asset:{title:'Add asset',fields:[['name','Asset name','text',true],['type','Asset type','select',true,['Property','Vehicles','Equipment','Other']],['purchase','Purchase value (USD)','number',true],['current','Current value (USD)','number',true]]}
};
let currentForm='';
function openModal(type){currentForm=type;let f=forms[type];document.getElementById('modalTitle').textContent=f.title;document.getElementById('formFields').innerHTML=f.fields.map(([name,label,kind,required,opts])=>`<div class="field ${kind==='text'&&name==='description'?'full':''}"><label>${label}</label>${kind==='select'?`<select name="${name}" ${required?'required':''}>${opts.map(o=>`<option value="${o}">${o.replace('_',' ')}</option>`).join('')}</select>`:`<input name="${name}" type="${kind}" ${required?'required':''} ${kind==='number'?'min="0" step="0.01"':''} ${kind==='date'?'value="'+new Date().toISOString().slice(0,10)+'"':''}>`}</div>`).join('');document.getElementById('modalback').classList.add('open')}
function closeModal(){document.getElementById('modalback').classList.remove('open')}
document.getElementById('recordForm').addEventListener('submit',e=>{e.preventDefault();let d=Object.fromEntries(new FormData(e.target).entries());let id=prefix=>prefix+'-'+Math.floor(1000+Math.random()*9000);
 if(currentForm==='transaction')db.transactions.unshift({...d,id:id('TRX'),amount:+d.amount});
 if(currentForm==='account')db.accounts.push({...d,id:id('ACC'),balance:+d.balance});
 if(currentForm==='trade')db.trades.unshift({...d,id:id('TRD'),value:+d.value});
 if(currentForm==='shipment')db.shipments.unshift({...d,id:id('SHP')});
 if(currentForm==='asset')db.assets.push({...d,id:id('AST'),purchase:+d.purchase,current:+d.current});
 save();closeModal();e.target.reset();toast('Record saved in this browser')});
function resetData(){if(confirm('Reset all demo records?')){db=JSON.parse(JSON.stringify(initial));save();toast('Demo data reset')}}
render();
