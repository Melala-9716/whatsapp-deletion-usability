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