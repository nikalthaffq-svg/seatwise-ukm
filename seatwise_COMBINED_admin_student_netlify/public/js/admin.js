
function apiUrlText(){ return location.origin + '/.netlify/functions/seatwise'; }
async function loadAdmin(){
  $('apiUrl').textContent = apiUrlText();
  try{
    const data=await api('list');
    const bookings=data.bookings||[];
    const m=data.metrics||{};
    $('metrics').innerHTML=[
      ['Total Bookings',m.total||0],
      ['Today',m.today||0],
      ['Active',m.active||0],
      ['Checked-in',m.checkedIn||0]
    ].map(x=>`<div class="card metric"><b>${x[1]}</b><span>${x[0]}</span></div>`).join('');
    $('bookingList').innerHTML=bookings.length?bookings.slice().reverse().slice(0,10).map(b=>`
      <div class="booking">
        <div><b>${esc(b.studentName)}</b><div class="meta"><span>${esc(b.library)}</span><span>${pretty(b.date)}</span><span>${esc(b.time)}</span><span>${esc(b.checkInCode)}</span></div></div>
        <div class="navlinks"><button class="btn success" onclick="setStatus('${esc(b.id)}','checked-in')">Check-in</button><button class="btn danger" onclick="setStatus('${esc(b.id)}','cancelled')">Cancel</button></div>
      </div>`).join(''):'<p class="muted">Belum ada booking daripada student.</p>';
    const counts={}; bookings.forEach(b=>counts[b.library]=(counts[b.library]||0)+1);
    const max=Math.max(1,...Object.values(counts));
    $('libraryBars').innerHTML=Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([name,count])=>`
      <div style="margin:13px 0"><div class="meta"><b style="color:var(--navy)">${esc(name)}</b><span>${count} bookings</span></div><div class="bar"><span style="width:${Math.round(count/max*100)}%"></span></div></div>`).join('') || '<p class="muted">No data yet.</p>';
    $('bookingTable').innerHTML=bookings.slice().reverse().map(b=>`<tr><td>${esc(b.id)}</td><td>${esc(b.studentName)}</td><td>${esc(b.studentEmail)}</td><td>${esc(b.library)}</td><td>${pretty(b.date)}</td><td>${esc(b.time)}</td><td class="status-${esc(b.status)}">${statusText(b.status)}</td></tr>`).join('');
  }catch(err){ $('bookingList').innerHTML='<p class="muted">Backend belum aktif. Pastikan deploy melalui Netlify dengan Functions.</p>'; toast('Error: '+err.message); }
}
async function setStatus(id,status){ try{ await api('status','POST',{id,status}); toast('Status updated.'); loadAdmin(); }catch(err){ toast('Error: '+err.message); } }
async function resetData(){ if(!confirm('Padam semua demo bookings?')) return; try{ await api('reset','POST',{}); toast('Data reset.'); loadAdmin(); }catch(err){ toast('Error: '+err.message); } }
window.addEventListener('DOMContentLoaded',loadAdmin);
setInterval(loadAdmin,30000);
