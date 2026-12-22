'use strict';
const SUPABASE_URL='https://hchdlnhwajiwhyfgrzkn.supabase.co',
SUPABASE_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhjaGRsbmh3YWppd2h5ZmdyemtuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5MzYwODEsImV4cCI6MjExMzUxMjA4MX0.f8y5h57dDXJtnVHumVlGCXN8cFlSRP2DKfNocBELtTQ';
async function db(path,body){
  const r=await fetch(SUPABASE_URL+'/rest/v1/'+path,{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},body:JSON.stringify(body||{})});
  const text=await r.text();
  if(!r.ok)throw Object.assign(new Error(text),{status:r.status});
  return text?JSON.parse(text):null;
}