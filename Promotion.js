(function(){
  window.Modules = window.Modules || {};
  const SK = 'vpmStudents', PK = 'vpmPromotions', AK = 'vpmAlumni', FK = 'vpmFees', SSK = 'vpmFeeStructure', ALUMNI = '__alumni__';
  const CLASSES = ['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12'], SECTIONS = ['A','B','C','D'];
  const DEF = {'Nursery':600,'LKG':600,'UKG':700,'1':800,'2':800,'3':850,'4':850,'5':900,'6':1000,'7':1000,'8':1100,'9':1300,'10':1300,'11':1500,'12':1500};
  const COLORS = ['#1e88e5','#7c4dff','#e91e63','#f59e0b','#16a34a'];
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const ICON = { alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>' };
  const svg = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICON[n]+'</svg>';
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clsLabel = c => c===ALUMNI ? 'Passed Out (Alumni)' : (isNaN(c) ? c : 'Class '+c);
  const initials = n => n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const colorOf = n => COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
  const z = n => String(n).padStart(2,'0');
  const localDate = d => d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
  const fdate = d => { const p = String(d).split('-'); return p.length===3 ? (+p[2])+' '+MON[+p[1]-1]+' '+p[0] : ''; };
  const arr = v => Array.isArray(v) ? v : [];
  const obj = v => (v && typeof v==='object' && !Array.isArray(v)) ? v : {};
  const av = (s) => window.vpmAv ? window.vpmAv(s, colorOf(s.name), esc(initials(s.name))) : '<span class="av" style="background:'+colorOf(s.name)+'">'+esc(initials(s.name))+'</span>';
  function read(k, d){ try{ const s = JSON.parse(localStorage.getItem(k)); return s==null?d:s; }catch(e){ return d; } }
  function write(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }

  Modules.promotion = function(root){
    if(sessionStorage.getItem('vpmRole')!=='Admin'){
      root.innerHTML = '<div class="soon"><div class="ring"></div><h2>ACCESS RESTRICTED</h2><p>Only the Admin can promote students.</p></div>'; return;
    }
    let students = arr(read(SK,[])), hist = arr(read(PK,[])), alumni = arr(read(AK,[]));
    if(!students.length){
      root.innerHTML = '<div class="soon"><div class="ring"></div><h2>NO STUDENTS FOUND</h2><p>Add students on the Students page first.</p></div>'; return;
    }
    const today = localDate(new Date());
    const $ = id => document.getElementById(id);
    const nextOf = c => { const i = CLASSES.indexOf(c); return (i>=0 && i<CLASSES.length-1) ? CLASSES[i+1] : ALUMNI; };
    const usedNow = () => CLASSES.filter(c=>students.some(s=>s.cls===c));
    const roster = () => students.filter(s=>s.cls===st.cls && s.sec===st.sec).sort((a,b)=>(+a.roll)-(+b.roll));
    const st = { cls:usedNow()[0], sec:'A', toCls:'', toSec:'A', sel:{}, fee:true };
    let mAction = null;
    function setFrom(){ st.toCls = nextOf(st.cls); st.toSec = st.sec; st.sel = {}; roster().forEach(s=>{ st.sel[s.id] = true; }); }
    setFrom();

    root.innerHTML =
      '<div class="pg-head"><div><h1>Class Promotion</h1><p>Move a whole class to the next class at the end of the session</p></div></div>'+
      '<div id="pMain"></div><div id="pHist"></div>'+
      '<div class="ov" id="mOv"><div class="md sm"><div class="warn">'+svg('alert')+'</div><h2 id="mT"></h2><p id="mX"></p>'+
      '<div class="mf"><button class="btn-g" id="mC">Cancel</button><button class="btn-p" id="mOk"></button></div></div></div>'+
      '<div class="toast" id="toast"></div>';

    function toast(msg, bad){
      const t = $('toast'); t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
      clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 3500);
    }
    function counts(){
      const r = roster(), n = r.filter(s=>st.sel[s.id]).length;
      if($('pc1')){ $('pc1').textContent = r.length; $('pc2').textContent = n; $('pc3').textContent = r.length-n; }
    }
    function draw(){
      const r = roster(), used = usedNow(); if(!used.length){ location.reload(); return; }
      if(used.indexOf(st.cls)<0){ st.cls = used[0]; st.sec = 'A'; setFrom(); }
      const opt = (list, val, lab) => list.map(o=>'<option value="'+esc(o)+'"'+(o===val?' selected':'')+'>'+esc(lab?lab(o):o)+'</option>').join('');
      $('pMain').innerHTML =
        '<div class="tools" style="align-items:flex-end">'+
        '<div class="fl"><label>From Class</label><select id="pFc">'+opt(used, st.cls, clsLabel)+'</select></div>'+
        '<div class="fl"><label>From Section</label><select id="pFs">'+opt(SECTIONS, st.sec)+'</select></div>'+
        '<div class="fl"><label>Move To</label><select id="pTc">'+opt(CLASSES.concat([ALUMNI]), st.toCls, clsLabel)+'</select></div>'+
        '<div class="fl" style="'+(st.toCls===ALUMNI?'display:none':'')+'"><label>To Section</label><select id="pTs">'+opt(SECTIONS, st.toSec)+'</select></div></div>'+
        '<div class="cards" style="grid-template-columns:repeat(3,1fr)">'+
          '<div class="sc cyan"><div class="lab">Students in this class</div><div class="val" id="pc1" style="font-size:28px">0</div></div>'+
          '<div class="sc green"><div class="lab">Will be promoted</div><div class="val" id="pc2" style="font-size:28px">0</div></div>'+
          '<div class="sc gold"><div class="lab">Will stay in this class</div><div class="val" id="pc3" style="font-size:28px">0</div></div></div>'+
        '<div class="panel" style="padding:12px">'+(r.length ?
          '<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="nosort" style="width:46px"><input type="checkbox" class="chk" id="pAll"></th><th class="nosort">Roll</th><th class="nosort">Student</th><th class="nosort">Admission No</th><th class="nosort">Father\'s Name</th></tr></thead><tbody>'+
          r.map(s=>'<tr><td><input type="checkbox" class="chk pc" data-id="'+esc(s.id)+'"'+(st.sel[s.id]?' checked':'')+'></td><td>'+esc(s.roll)+'</td>'+
            '<td><div class="who">'+av(s)+'<b>'+esc(s.name)+'</b></div></td><td>'+esc(s.id)+'</td><td>'+esc(s.father)+'</td></tr>').join('')+
          '</tbody></table></div><p class="pn" style="padding:8px 12px">Untick students who failed or must repeat the class. They will stay in the current class.</p>'
          : '<div class="empty">No students in '+esc(clsLabel(st.cls))+' - '+esc(st.sec)+'.</div>')+'</div>'+
        '<div class="panel" style="margin-top:18px"><label class="check2"><input type="checkbox" id="pFee"'+(st.fee?' checked':'')+'> Start a new fee session for this class (unpaid dues are carried forward)</label>'+
        '<div class="mf"><button class="btn-p" id="pGo"'+(r.length?'':' disabled')+'>Promote Selected Students</button></div></div>';
      counts();
      $('pFc').onchange = e => { st.cls = e.target.value; setFrom(); draw(); };
      $('pFs').onchange = e => { st.sec = e.target.value; setFrom(); draw(); };
      $('pTc').onchange = e => { st.toCls = e.target.value; draw(); };
      if($('pTs')) $('pTs').onchange = e => { st.toSec = e.target.value; };
      $('pFee').onchange = e => { st.fee = e.target.checked; };
      if($('pAll')){
        $('pAll').checked = r.every(s=>st.sel[s.id]);
        $('pAll').onchange = e => { r.forEach(s=>{ st.sel[s.id] = e.target.checked; }); document.querySelectorAll('.pc').forEach(c=>{ c.checked = e.target.checked; }); counts(); };
      }
      document.querySelectorAll('.pc').forEach(c=>c.onchange = () => { st.sel[c.dataset.id] = c.checked; if($('pAll')) $('pAll').checked = r.every(s=>st.sel[s.id]); counts(); });
      $('pGo').onclick = askPromote;
    }
    function drawHist(){
      const h = hist.slice().reverse();
      $('pHist').innerHTML = '<div class="pg-head" style="margin-top:30px"><div><h1 style="font-size:20px">Promotion History</h1></div>'+
        (hist.length ? '<div class="acts"><button class="btn-g" id="pUndo">Undo Last Promotion</button></div>' : '')+'</div>'+
        '<div class="panel" style="padding:12px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th class="nosort">Date</th><th class="nosort">From</th><th class="nosort">To</th><th class="nosort">Promoted</th><th class="nosort">Stayed</th><th class="nosort">New Fee Session</th></tr></thead><tbody>'+
        (h.length ? h.map(x=>'<tr><td>'+esc(fdate(x.date))+'</td><td>'+esc(clsLabel(x.from.cls))+' - '+esc(x.from.sec)+'</td><td>'+(x.to.alumni?'Passed Out (Alumni)':esc(clsLabel(x.to.cls))+' - '+esc(x.to.sec))+'</td><td>'+x.moved+'</td><td>'+x.stayed+'</td><td>'+(x.fee?'Yes':'No')+'</td></tr>').join('')
          : '<tr><td colspan="6"><div class="empty">No promotions done yet.</div></td></tr>')+'</tbody></table></div></div>';
      if($('pUndo')) $('pUndo').onclick = () => openModal('Undo Last Promotion', 'Students moved in the last promotion will go back to their previous class, roll number and fee session. Fee payments made after the promotion are not changed.', 'Undo Promotion', doUndo);
    }
    function openModal(t, x, ok, run){ $('mT').textContent = t; $('mX').textContent = x; $('mOk').textContent = ok; mAction = run; $('mOv').classList.add('show'); }
    function closeModal(){ $('mOv').classList.remove('show'); }

    function askPromote(){
      const r = roster(), n = r.filter(s=>st.sel[s.id]).length;
      if(!n){ toast('Please select at least one student', true); return; }
      if(st.toCls!==ALUMNI && st.toCls===st.cls && st.toSec===st.sec){ toast('Choose a different class or section to move to', true); return; }
      const dest = st.toCls===ALUMNI ? 'Passed Out (Alumni). They will be removed from the active student list.' : clsLabel(st.toCls)+' - '+st.toSec+'.';
      openModal('Promote Students', n+' student(s) from '+clsLabel(st.cls)+' - '+st.sec+' will be moved to '+dest+' '+(r.length-n)+' will stay. Roll numbers are kept when free, otherwise the next free number is given.'+(st.fee?' A new fee session will start and unpaid dues will be carried forward.':''), 'Promote', doPromote);
    }
    function doPromote(){
      const ros = roster(), mv = ros.filter(s=>st.sel[s.id]), stay = ros.filter(s=>!st.sel[s.id]);
      if(!mv.length) return;
      const prev = ros.map(s=>Object.assign({}, s));
      const grad = st.toCls===ALUMNI;
      const pays = arr(read(FK,[])), fs = Object.assign({}, DEF, obj(read(SSK,{})));
      const rcn = p => parseInt(String(p.rcpt).replace(/\D/g,''),10)||0;
      const maxRc = pays.reduce((a,p)=>Math.max(a,rcn(p)),0);
      const next = students.map(s=>Object.assign({}, s)), byId = {}; next.forEach(s=>{ byId[s.id] = s; });
      if(st.fee){
        ros.forEach(r=>{
          const s = byId[r.id];
          const paid = pays.filter(p=>p.sid===s.id && rcn(p)>(+s.rcFrom||0)).reduce((a,p)=>a+(+p.amount||0),0);
          s.carry = Math.max(0, (+fs[s.cls]||0)*12 + (+s.carry||0) - paid); s.rcFrom = maxRc;
        });
      }
      const ids = new Set(mv.map(s=>s.id)); let out = next, al = alumni.slice();
      if(grad){
        mv.forEach(s=>al.push(Object.assign({}, byId[s.id], { left:today, lastClass:s.cls })));
        out = next.filter(s=>!ids.has(s.id));
      } else {
        const taken = new Set(next.filter(x=>!ids.has(x.id) && x.cls===st.toCls && x.sec===st.toSec).map(x=>String(x.roll)));
        let mx = Array.from(taken).reduce((a,r)=>Math.max(a,+r||0),0);
        mv.slice().sort((a,b)=>(+a.roll)-(+b.roll)).forEach(m=>{
          const s = byId[m.id]; let r = String(s.roll);
          if(taken.has(r)){ mx++; r = String(mx); } else mx = Math.max(mx, +r||0);
          taken.add(r); s.cls = st.toCls; s.sec = st.toSec; s.roll = r;
        });
      }
      if(!write(SK, out)){ toast('Could not save data', true); return; }
      hist.push({ id:'PR'+Date.now(), date:today, from:{cls:st.cls, sec:st.sec}, to:grad?{alumni:true}:{cls:st.toCls, sec:st.toSec}, moved:mv.length, stayed:stay.length, fee:st.fee, prev:prev, grad:grad?mv.map(s=>s.id):[] });
      hist = hist.slice(-15); write(PK, hist); write(AK, al);
      students = out; alumni = al; setFrom(); draw(); drawHist();
      toast(mv.length+' student(s) promoted successfully');
    }
    function doUndo(){
      const b = hist[hist.length-1]; if(!b) return;
      const gs = new Set(b.grad||[]); const s2 = students.slice();
      b.prev.forEach(p=>{
        const i = s2.findIndex(x=>x.id===p.id);
        if(i>=0) s2[i] = Object.assign({}, p); else if(gs.has(p.id)) s2.push(Object.assign({}, p));
      });
      const al = alumni.filter(a=>!gs.has(a.id));
      if(!write(SK, s2)){ toast('Could not save data', true); return; }
      hist.pop(); write(PK, hist); write(AK, al); students = s2; alumni = al;
      st.cls = usedNow()[0]; st.sec = 'A'; setFrom(); draw(); drawHist(); toast('Last promotion has been undone');
    }

    $('mC').onclick = closeModal;
    $('mOk').onclick = () => { const f = mAction; closeModal(); if(f) f(); };
    $('mOv').onclick = e => { if(e.target.id==='mOv') closeModal(); };
    document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });
    draw(); drawHist();
  };
})();