
const API_DEFAULT = (window.SEATWISE_CONFIG && window.SEATWISE_CONFIG.apiBase) || '/.netlify/functions/seatwise';
function apiBase(){ return localStorage.getItem('seatwiseApiBase') || API_DEFAULT; }
async function api(action, method='GET', body=null){
  const url = apiBase() + '?action=' + encodeURIComponent(action);
  const res = await fetch(url,{method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):null});
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error || 'API error');
  return data;
}
function $(id){return document.getElementById(id)}
function today(){return new Date().toISOString().slice(0,10)}
function uid(){return 'SW-' + Math.random().toString(36).slice(2,6).toUpperCase() + '-' + Date.now().toString().slice(-4)}
function toast(msg){ const n=document.createElement('div'); n.className='toast'; n.textContent=msg; document.body.appendChild(n); setTimeout(()=>n.remove(),3200)}
function esc(x=''){return String(x).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function pretty(d){try{return new Date(d+'T00:00:00').toLocaleDateString('en-MY',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}catch{return d}}
function statusText(s){return String(s||'confirmed').replace('-',' ').replace(/\b\w/g,c=>c.toUpperCase())}
const libraries=[
 'Tun Seri Lanang Library','Second Cluster Library','Dr. Abdul Latiff Library','Law Library','Malay World & Civilization Library','HCTM Library','HTAB Library','Pre-Clinical Library','FEP UKM Mini Library','FTSM Digital Study Space','Pusanika Student Study Lounge','Graduate Centre Reading Room'
];
const zones=['Quiet Focus Zone','Discussion Pods','Digital / Power Zone'];
