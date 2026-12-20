(function(){
  function read(k,d){ try{ const s = JSON.parse(localStorage.getItem(k)); return s==null ? d : s; }catch(e){ return d; } }
  const arr = v => Array.isArray(v) ? v : [];
  const obj = v => (v && typeof v==='object' && !Array.isArray(v)) ? v : {};
  const z = n => String(n).padStart(2,'0');
  const ld = d => d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const fd = s => { const p = s.split('-'); return (+p[2])+' '+MON[+p[1]-1]+' '+p[0]; };
  const money = n => '\u20B9'+Number(n).toLocaleString('en-IN');
  const clsLabel = c => isNaN(c) ? c : 'Class '+c;

  window.SCHOOL = Object.assign({ name:'V.P.M. Convent School', short:'V.P.M.', address:'Asaipur, Jodhapur, Bhadohi', session:'2026-27' }, obj(read('vpmSchool',{})));

  const DEF = {'Nursery':600,'LKG':600,'UKG':700,'1':800,'2':800,'3':850,'4':850,'5':900,'6':1000,'7':1000,'8':1100,'9':1300,'10':1300,'11':1500,'12':1500};
  const fs = Object.assign({}, DEF, obj(read('vpmFeeStructure',{})));
  const students = arr(read('vpmStudents',[])), teachers = arr(read('vpmTeachers',[])),
        pays = arr(read('vpmFees',[])), att = obj(read('vpmAttendance',{}));
  const now = new Date(), today = ld(now), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // ----- attendance -----
  const byDate = {};
  Object.keys(att).forEach(k=>{
    const d = k.split('|')[0], m = obj(att[k]);
    byDate[d] = byDate[d] || {p:0,t:0};
    Object.keys(m).forEach(id=>{ byDate[d].t++; if(m[id]==='P' || m[id]==='L') byDate[d].p++; });
  });
  const dates = Object.keys(byDate).sort();
  const pct = d => byDate[d].t ? Math.round(byDate[d].p*1000/byDate[d].t)/10 : 0;
  let attLabel = "Today's Attendance", attVal = 0, attNote = 'No attendance marked yet';
  const ref = byDate[today] ? today : (dates.length ? dates[dates.length-1] : null);
  if(ref){
    attVal = pct(ref); attLabel = ref===today ? "Today's Attendance" : 'Latest Attendance';
    attNote = byDate[ref].p+' of '+byDate[ref].t+' present'+(ref===today ? '' : ' on '+fd(ref));
  }
  const last = dates.slice(-6);

  // ----- fees -----
  const paid = {}; pays.forEach(p=>{ paid[p.sid] = (paid[p.sid]||0) + (+p.amount||0); });
  let pending = 0; students.forEach(s=>{ pending += Math.max(0, (+fs[s.cls]||0)*12 - (paid[s.id]||0)); });
  const total = pays.reduce((a,p)=>a+(+p.amount||0),0);
  const feeTo = total>=100000 ? total/100000 : total/1000, feeSuf = total>=100000 ? ' L' : ' K';
  const feeLabels = [], feeData = [];
  for(let i=5;i>=0;i--){
    const d = new Date(now.getFullYear(), now.getMonth()-i, 1), key = d.getFullYear()+'-'+z(d.getMonth()+1);
    feeLabels.push(MON[d.getMonth()]);
    feeData.push(Math.round(pays.filter(p=>String(p.date).slice(0,7)===key).reduce((a,p)=>a+(+p.amount||0),0)/100)/10);
  }

  // ----- students by section -----
  const G = [['Nursery - UKG',['Nursery','LKG','UKG'],'#1e88e5'],['Class 1 - 5',['1','2','3','4','5'],'#7c4dff'],
    ['Class 6 - 8',['6','7','8'],'#e91e63'],['Class 9 - 10',['9','10'],'#f59e0b'],['Class 11 - 12',['11','12'],'#16a34a']];
  const sections = G.map(g=>({name:g[0], v:students.filter(s=>g[1].indexOf(s.cls)>=0).length, c:g[2]})).filter(x=>x.v>0);

  // ----- notices and events -----
  const notices = arr(read('vpmNotices',[])).filter(n=>n && n.t).slice(0,4);
  const events = arr(read('vpmEvents',[])).filter(e=>e && e.t && /^\d{4}-\d{2}-\d{2}$/.test(e.date)).map(e=>{
    const p = e.date.split('-');
    return {t:e.t, date:e.date, off:Math.round((new Date(+p[0],+p[1]-1,+p[2]) - t0)/86400000)};
  }).filter(e=>e.off>=0).sort((a,b)=>a.off-b.off).slice(0,4);

  // ----- recent activity -----
  const rel = d => { const p = d.split('-'); const o = Math.round((t0 - new Date(+p[0],+p[1]-1,+p[2]))/86400000); return o<=0 ? 'Today' : o===1 ? 'Yesterday' : fd(d); };
  let acts = [];
  pays.forEach(p=>acts.push({d:String(p.date), t:'Fee receipt '+p.rcpt+' collected from '+p.name+' ('+money(p.amount)+')', c:'gold'}));
  Object.keys(att).forEach(k=>{ const q = k.split('|'); acts.push({d:q[0], t:'Attendance saved for '+clsLabel(q[1])+' - '+q[2], c:'cyan'}); });
  acts = acts.filter(a=>/^\d{4}-\d{2}-\d{2}$/.test(a.d)).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0).slice(0,5).map(a=>({t:a.t, m:rel(a.d), c:a.c}));

  const boys = students.filter(s=>s.gender==='Male').length, girls = students.filter(s=>s.gender==='Female').length;
  const payroll = teachers.reduce((a,t)=>a+(+t.salary||0),0);

  window.DB = {
    stats: [
      { label:'Total Students', to:students.length, pre:'', suf:'', dec:0, icon:'students', color:'cyan', note:boys+' boys, '+girls+' girls' },
      { label:'Total Teachers', to:teachers.length, pre:'', suf:'', dec:0, icon:'teachers', color:'violet', note:'Monthly payroll '+money(payroll) },
      { label:attLabel, to:attVal, pre:'', suf:'%', dec:1, icon:'attendance', color:'green', note:attNote },
      { label:'Fees Collected', to:feeTo, pre:'\u20B9', suf:feeSuf, dec:1, icon:'fees', color:'gold', note:'Pending dues '+money(pending) }
    ],
    weekLabels: last.map(d=>fd(d).split(' ').slice(0,2).join(' ')),
    weekAttendance: last.map(pct),
    feeLabels: feeLabels,
    feeData: feeData,
    sections: sections,
    notices: notices,
    events: events,
    activity: acts,
    actions: [
      { t:'New Admission',   icon:'students',   h:'students.html' },
      { t:'Mark Attendance', icon:'attendance', h:'attendance.html' },
      { t:'Collect Fees',    icon:'fees',       h:'fees.html' },
      { t:'Add Result',      icon:'results',    h:'results.html' }
    ]
  };
})();



/* ---- access scope and helpers ---- */
(function(){
  const role = sessionStorage.getItem('vpmRole') || '', cls = sessionStorage.getItem('vpmCls') || '', sec = sessionStorage.getItem('vpmSec') || '';
  window.vpmScope = role === 'Teacher' ? function(s){ return s.cls === cls && s.sec === sec; } : null;
  window.vpmSecs = function(a){ return (role === 'Teacher' && sec) ? [sec] : a; };
  window.vpmHash = async function(u, p){
    if(!(window.crypto && crypto.subtle)) throw new Error('nocrypto');
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('vpm-schoolverse:'+u+':'+p));
    return Array.from(new Uint8Array(b)).map(function(x){ return x.toString(16).padStart(2,'0'); }).join('');
  };
})();