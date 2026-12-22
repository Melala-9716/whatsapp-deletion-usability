'use strict';
const SUPABASE_URL='https://hchdlnhwajiwhyfgrzkn.supabase.co',
SUPABASE_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhjaGRsbmh3YWppd2h5ZmdyemtuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5MzYwODEsImV4cCI6MjExMzUxMjA4MX0.f8y5h57dDXJtnVHumVlGCXN8cFlSRP2DKfNocBELtTQ';
async function db(path,body){
  const r=await fetch(SUPABASE_URL+'/rest/v1/'+path,{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},body:JSON.stringify(body||{})});
  const text=await r.text();
  if(!r.ok)throw Object.assign(new Error(text),{status:r.status});
  return text?JSON.parse(text):null;
}
const NAMES=['Original WhatsApp','Proposed design'];
const Q=[['easiest','Which design is easiest to understand?'],['prevents','Which design best prevents accidental deletion?'],['vote','Which design would you prefer to use? (your vote)']];
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const app=h=>{$('#app').innerHTML=h};

function start(){
  if(localStorage.getItem('voted'))return thanks();
  app(`<section class="card"><h2>Welcome</h2><p>Try two ways of deleting a message, then tell us which you prefer. Your answers are anonymous.</p>
  <button class="main" id="go">Start</button></section><a href="#researcher">Researcher</a>`);
  $('#go').onclick=study;
}
async function thanks(){
  app(`<section class="card"><h2>Thank you, your vote is recorded</h2><div id="poll">Loading results…</div></section><a href="#researcher">Researcher</a>`);
  let h;
  try{const t=await db('rpc/vote_totals');h=poll(Object.fromEntries(t.map(x=>[x.vote,x.total])))}catch(e){h='<p>Results could not be loaded. Refresh to try again.</p>'}
  if($('#poll'))$('#poll').innerHTML=h;
}
function study(){
  const tried=new Set();
  app(`<section class="card"><h2>Try both designs</h2><p>Imagine you sent the last message to the wrong chat and want to remove it for everyone. Choose an option in each design. If you cancel, tap the message to open the menu again.</p></section>
  <div class="grid">${NAMES.map((n,i)=>`<div><h3>${n}</h3><div class="phone" id="p${i}"></div></div>`).join('')}</div>
  <section class="card"><h2>Your answers</h2>${Q.map(([k,q])=>`<label>${q}<select id="${k}"><option value="">Choose</option>${NAMES.map(n=>`<option>${n}</option>`).join('')}</select></label>`).join('')}
  <label>Why did you choose this design?<textarea id="why" rows="3" maxlength="500"></textarea></label>
  <button class="main" id="send">Submit</button> <p id="err" role="alert"></p></section>`);
  NAMES.forEach((_,i)=>{phone(i,tried);menu(i,tried)});
  $('#send').onclick=async()=>{
    const r={};
    for(const k of [...Q.map(q=>q[0]),'why'])r[k]=$('#'+k).value.trim();
    if(tried.size<2)return $('#err').textContent='Please delete the message in both designs first.';
    if(Object.values(r).some(v=>!v))return $('#err').textContent='Please answer every question.';
    let device=localStorage.getItem('device');
    if(!device)localStorage.setItem('device',device=crypto.randomUUID());
    $('#send').disabled=true;
    try{await db('votes',{device,...r})}catch(e){
      if(e.status!==409){$('#send').disabled=false;return $('#err').textContent='Your vote was not saved. Check your internet and try again.'}
    }
    localStorage.setItem('voted','1');thanks();
  };
}
function phone(i,tried,state=''){
  const box=$('#p'+i);
  box.innerHTML=`<div class="head">Study group</div><div class="chat"><p class="msg">Are we meeting tomorrow?</p><p class="msg me">Yes, at the library.</p>
  ${state==='me'?'':state==='all'?'<p class="msg me gone">You deleted this message</p>':'<button class="msg me target">Can you send me the money for the gift tonight?</button>'}</div>
  <button class="restart">Restart this design</button>`;
  box.querySelector('.restart').onclick=()=>{phone(i,tried);menu(i,tried)};
  const target=box.querySelector('.target');
  if(target)target.onclick=()=>menu(i,tried);
}

function menu(i,tried){
  const box=$('#p'+i), note=t=>i===1?`<small>${t}</small>`:'';
  const show=h=>{box.querySelector('.overlay')?.remove();box.insertAdjacentHTML('beforeend',`<div class="overlay"><div class="dialog" role="dialog">${h}</div></div>`)};
  const on=(c,f)=>{const b=box.querySelector('.'+c);if(b)b.onclick=f};
  const done=s=>{tried.add(i);phone(i,tried,s);if(s!=='me')return;
    box.insertAdjacentHTML('beforeend','<div class="toast" role="status">Message deleted for me <button>Undo</button></div>');
    const t=box.querySelector('.toast'), timer=setTimeout(()=>t.remove(),5000);
    t.querySelector('button').onclick=()=>{clearTimeout(timer);tried.delete(i);phone(i,tried)}}, cancel=()=>phone(i,tried);
  const quote='<blockquote>Can you send me the money for the gift tonight?</blockquote>';
  const opt=(c,icon,title,text)=>`<button class="${c} opt"><span aria-hidden="true">${icon}</span><b>${title}<small>${text}</small></b></button>`;
  if(i===1)show(`<p>Who should this be removed for?</p>${quote}${opt('me-btn','👤','Delete for me','Only removes the message from your chat.')}${opt('all','👥','Delete for everyone','Removes the message from everyone\u2019s chat.')}<button class="no plain">Cancel</button>`);
  else show('<p>Delete message?</p><button class="me-btn">Delete for me</button><button class="all">Delete for everyone</button><button class="no">Cancel</button>');
  box.querySelector('.overlay').classList.add('d'+i);
  on('me-btn',()=>done('me'));on('no',cancel);
  on('all',()=>{if(i!==1)return done('all');
    show(`<div class="warn" aria-hidden="true">⚠️</div><p>Delete this message for everyone?</p>${quote}<div>This action cannot be undone.</div><div class="pair"><button class="no">Cancel</button><button class="yes">Confirm deletion</button></div>`);
    box.querySelector('.overlay').classList.add('confirm');
    on('no',cancel);on('yes',()=>done('all'))});
}
const rows=all=>[['Response','Submitted (UTC)','Easiest to understand','Best prevents accidental deletion','Preferred design (vote)','Why'],
  ...all.map((r,n)=>[n+1,r.created_at,r.easiest,r.prevents,r.vote,r.why])];
const toCsv=t=>'\ufeff'+t.map(r=>r.map(c=>{let s=String(c);if(/^[=+\-@]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`}).join(',')).join('\r\n');

function poll(c){
  const sum=NAMES.reduce((a,n)=>a+(c[n]||0),0);
  return `<h2>Voting results (people who voted: ${sum})</h2>`+NAMES.map(n=>{const v=c[n]||0,p=sum?Math.round(100*v/sum):0;return `<div>${n}: ${v} vote${v===1?'':'s'} (${p}%)</div><div class="bar"><div style="width:${p}%"></div></div>`}).join('');
}
async function researcher(){
  const pass=prompt('Researcher passcode');
  let all;
  try{if(!pass)throw 0;all=await db('rpc/get_responses',{pass})}catch(e){if(pass)alert('Could not open results. Check the passcode, your internet and the Supabase setup.');location.hash='';return}
  const t=rows(all), count={};
  all.forEach(r=>count[r.vote]=(count[r.vote]||0)+1);
  app(`<section class="card">${poll(count)}</section>
  <section class="card"><h2>Responses</h2><div class="scroll"><table>${t.map((r,i)=>`<tr>${r.map(c=>i?`<td>${esc(c)}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</table></div></section>
  <button class="main" id="csv">Export CSV</button> <button class="danger" id="wipe">Reset all data</button> <button id="back">Back to voting page</button>`);
  $('#csv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([toCsv(t)],{type:'text/csv'}));a.download='responses.csv';a.click()};
  $('#wipe').onclick=async()=>{if(!confirm('Delete ALL votes permanently?'))return;
    try{await db('rpc/reset_votes',{pass});location.hash=''}catch(e){alert('Reset failed.')}};
  $('#back').onclick=()=>{location.hash=''};
}
const route=()=>location.hash==='#researcher'?researcher():start();
onhashchange=route;route();
