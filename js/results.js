(function(){
  window.Modules = window.Modules || {};
  const SK = 'vpmStudents', RK = 'vpmResults';
  const CLASSES = ['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12'];
  const SECTIONS = ['A','B','C','D'];
  const EXAMS = ['Unit Test 1','Half Yearly','Unit Test 2','Annual Exam'];
  const COLORS = ['#1e88e5','#7c4dff','#e91e63','#f59e0b','#16a34a'];
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const ICON = {
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    print:'<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'
  };
  const svg = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICON[n]+'</svg>';
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clsLabel = c => isNaN(c) ? c : 'Class '+c;
  const initials = n => n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const colorOf = n => COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
  const z = n => String(n).padStart(2,'0');
  function read(k, def){ try{ const s = JSON.parse(localStorage.getItem(k)); return s==null ? def : s; }catch(e){ return def; } }
  function write(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }

  function subjectsFor(c){
    const i = CLASSES.indexOf(c);
    if(i<=2) return ['English','Hindi','Mathematics','General Knowledge','Art'];
    if(i<=7) return ['English','Hindi','Mathematics','EVS','Computer'];
    if(i<=10) return ['English','Hindi','Mathematics','Science','Social Science','Sanskrit','Computer'];
    return ['English','Hindi','Mathematics','Science','Social Science','Computer'];
  }
  function gradeOf(p){
    return p>=90?'A+':p>=80?'A':p>=70?'B+':p>=60?'B':p>=50?'C':p>=40?'D':'E';
  }
  function gradeColor(g){
    return (g==='A+'||g==='A')?'#16a34a':(g==='B+'||g==='B')?'#1e88e5':(g==='C'||g==='D')?'#f59e0b':'#e91e63';
  }
  // marks: {subject: value}; returns null if incomplete or invalid
  function calcOf(marks, max, subs){
    if(!marks) return null;
    let tot = 0, pass = true;
    for(const j of subs){
      const raw = marks[j];
      if(raw===undefined || raw===null || String(raw).trim()==='') return null;
      const v = +raw;
      if(!isFinite(v) || v<0 || v>max) return null;
      tot += v; if(v < max*0.33) pass = false;
    }
    const mt = max*subs.length, pct = Math.round(tot*1000/mt)/10;
    return { tot:tot, mt:mt, pct:pct, grade:gradeOf(pct), pass:pass };
  }

  Modules.results = function(root){
    const all = (function(){ const a = read(SK, []); return Array.isArray(a) ? a.filter(s=>!window.vpmScope||window.vpmScope(s)) : a; })();
    if(!Array.isArray(all) || !all.length){
      root.innerHTML = '<div class="soon"><div class="ring"></div><h2>NO STUDENTS FOUND</h2><p>Please open the Students page once, then come back here.</p></div>';
      return;
    }
    let store = read(RK, {});
    if(!store || typeof store!=='object' || Array.isArray(store)) store = {};
    const used = CLASSES.filter(c=>all.some(s=>s.cls===c));
    const st = { tab:'entry', exam:EXAMS[0], cls:used[0], sec:(window.vpmSecs?window.vpmSecs(SECTIONS):SECTIONS)[0], max:100, draft:{} };
    const $ = id => document.getElementById(id);
    const key = () => st.exam+'|'+st.cls+'|'+st.sec;
    const roster = () => all.filter(s=>s.cls===st.cls && s.sec===st.sec).sort((a,b)=>(+a.roll)-(+b.roll));
    const subs = () => subjectsFor(st.cls);

    root.innerHTML =
      '<div class="pg-head"><div><h1>Results</h1><p>Enter marks, view rankings and print report cards</p></div></div>'+
      '<div class="tools">'+
        '<select id="rExam">'+EXAMS.map(e=>'<option>'+e+'</option>').join('')+'</select>'+
        '<select id="rCls">'+used.map(c=>'<option value="'+c+'">'+clsLabel(c)+'</option>').join('')+'</select>'+
        '<select id="rSec">'+(window.vpmSecs?window.vpmSecs(SECTIONS):SECTIONS).map(c=>'<option>'+c+'</option>').join('')+'</select>'+
      '</div>'+
      '<div class="tabs" id="rTabs"><button class="tab" data-t="entry">Enter Marks</button><button class="tab" data-t="results">Class Results</button></div>'+
      '<div id="rBody"></div>'+
      '<div class="ov" id="cOv"><div class="md" style="max-width:720px"><div id="cBox"></div>'+
      '<div class="mf"><button class="btn-g" id="cClose">Close</button><button class="btn-p" id="cPrint">'+svg('print')+'Print Report Card</button></div></div></div>'+
      '<div class="toast" id="toast"></div>';

    function toast(msg, bad){
      const t = $('toast'); t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
      clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 2800);
    }

    function loadSheet(){
      const sh = store[key()];
      if(sh){ st.max = sh.max; st.draft = JSON.parse(JSON.stringify(sh.marks)); }
      else { st.max = 100; st.draft = {}; }
    }
    function refresh(){ loadSheet(); setTab(st.tab); }
    function setTab(t){
      st.tab = t;
      document.querySelectorAll('#rTabs .tab').forEach(b=>b.classList.toggle('on', b.dataset.t===t));
      if(t==='entry') vEntry(); else vResults();
    }

    // ================= ENTRY =================
    function vEntry(){
      const r = roster(), S = subs(), saved = !!store[key()];
      if(!r.length){ $('rBody').innerHTML = '<div class="panel"><div class="empty">No students in '+esc(clsLabel(st.cls))+' - '+esc(st.sec)+'.</div></div>'; return; }
      $('rBody').innerHTML =
        '<div class="tools" style="align-items:center">'+
          '<div class="fl" style="min-width:210px"><label>Maximum Marks per Subject</label><input type="number" id="rMax" min="1" max="500" value="'+st.max+'"></div>'+
          '<div style="flex:1"></div>'+
          '<button class="btn-g" id="rFill">Fill Sample Marks</button>'+
          '<button class="btn-g" id="rClear">Clear</button>'+
          '<button class="btn-p" id="rSave">'+svg('save')+'Save Marks</button>'+
        '</div>'+
        '<div class="panel" style="padding:12px"><div class="att-st">'+(saved
          ? '<span class="st-ok">Marks already saved for this exam. You can edit and save again.</span>'
          : '<span class="st-no">Marks not saved yet for this exam.</span>')+' &nbsp; Pass mark: 33% in every subject.</div>'+
        '<div class="tbl-wrap"><table class="tbl" style="min-width:'+(420+S.length*100)+'px"><thead><tr>'+
          '<th class="nosort">Roll</th><th class="nosort">Student</th>'+S.map(j=>'<th class="nosort">'+esc(j)+'</th>').join('')+
          '<th class="nosort">Total</th><th class="nosort">%</th><th class="nosort">Grade</th></tr></thead><tbody>'+
        r.map(s=>'<tr><td>'+esc(s.roll)+'</td>'+
          '<td><div class="who"><span class="av" style="background:'+colorOf(s.name)+'">'+esc(initials(s.name))+'</span><b>'+esc(s.name)+'</b></div></td>'+
          S.map((j,k)=>'<td><input class="mk-in" type="number" min="0" max="'+st.max+'" data-s="'+esc(s.id)+'" data-j="'+k+'" value="'+esc((st.draft[s.id]&&st.draft[s.id][j]!==undefined)?st.draft[s.id][j]:'')+'"></td>').join('')+
          '<td id="ct_'+esc(s.id)+'">-</td><td id="cp_'+esc(s.id)+'">-</td><td id="cg_'+esc(s.id)+'">-</td></tr>').join('')+
        '</tbody></table></div></div>';

      r.forEach(s=>updRow(s.id));
      document.querySelectorAll('.mk-in').forEach(inp=>inp.oninput = e => {
        const sid = e.target.dataset.s, j = S[+e.target.dataset.j];
        st.draft[sid] = st.draft[sid] || {}; st.draft[sid][j] = e.target.value;
        e.target.classList.remove('bad'); updRow(sid);
      });
      $('rMax').onchange = e => {
        const v = +e.target.value;
        if(!(v>=1 && v<=500)){ toast('Maximum marks must be between 1 and 500', true); e.target.value = st.max; return; }
        st.max = v; vEntry();
      };
      $('rFill').onclick = () => {
        r.forEach(s=>{ st.draft[s.id] = {}; S.forEach(j=>{ st.draft[s.id][j] = String(Math.round(st.max*(0.3+Math.random()*0.68))); }); });
        vEntry(); toast('Sample marks filled. Click Save Marks to store them.');
      };
      $('rClear').onclick = () => { st.draft = {}; vEntry(); };
      $('rSave').onclick = saveMarks;
    }
    function updRow(sid){
      const c = calcOf(st.draft[sid], st.max, subs());
      const t = $('ct_'+sid), p = $('cp_'+sid), g = $('cg_'+sid);
      if(!t) return;
      if(!c){ t.textContent = '-'; p.textContent = '-'; g.innerHTML = '-'; return; }
      t.textContent = c.tot+' / '+c.mt; p.textContent = c.pct+'%';
      g.innerHTML = '<span class="badge" style="--c:'+gradeColor(c.grade)+'">'+c.grade+'</span>';
    }
    function saveMarks(){
      const r = roster(), S = subs(); let bad = false; const clean = {};
      document.querySelectorAll('.mk-in').forEach(i=>i.classList.remove('bad'));
      r.forEach(s=>{
        clean[s.id] = {};
        S.forEach((j,k)=>{
          const raw = st.draft[s.id] && st.draft[s.id][j];
          const v = (raw===undefined || String(raw).trim()==='') ? NaN : +raw;
          if(!isFinite(v) || v<0 || v>st.max){
            bad = true;
            const el = document.querySelector('.mk-in[data-s="'+s.id+'"][data-j="'+k+'"]'); if(el) el.classList.add('bad');
          } else clean[s.id][j] = v;
        });
      });
      if(bad){ toast('Enter valid marks (0 to '+st.max+') for every student and subject', true); return; }
      store[key()] = { max:st.max, marks:clean };
      if(!write(RK, store)){ toast('Could not save data', true); return; }
      toast('Marks saved successfully'); vEntry();
    }

    // ================= RESULTS =================
    function buildRows(){
      const sh = store[key()]; if(!sh) return null;
      const S = subs();
      const rows = roster().map(s=>({ s:s, c:calcOf(sh.marks[s.id], sh.max, S), m:sh.marks[s.id] })).filter(x=>x.c);
      rows.sort((a,b)=>b.c.tot-a.c.tot);
      rows.forEach((x,i)=>{ x.rank = (i>0 && rows[i-1].c.tot===x.c.tot) ? rows[i-1].rank : i+1; });
      return { rows:rows, max:sh.max, S:S };
    }
    function vResults(){
      const d = buildRows();
      if(!d || !d.rows.length){
        $('rBody').innerHTML = '<div class="panel"><div class="empty">No marks saved for '+esc(st.exam)+', '+esc(clsLabel(st.cls))+' - '+esc(st.sec)+'.<br>Use the Enter Marks tab first.</div></div>';
        return;
      }
      const n = d.rows.length, passed = d.rows.filter(x=>x.c.pass).length;
      const avg = Math.round(d.rows.reduce((a,x)=>a+x.c.pct,0)*10/n)/10;
      const cards = [['Students',n,'cyan'],['Pass Percentage',Math.round(passed*1000/n)/10+'%','green'],['Class Average',avg+'%','gold'],['Topper',d.rows[0].s.name,'violet']];
      $('rBody').innerHTML =
        '<div class="cards">'+cards.map((x,i)=>'<div class="sc '+x[2]+'" style="animation-delay:'+i*.08+'s"><div class="lab">'+x[0]+'</div><div class="val" style="font-size:'+(i===3?'20':'28')+'px">'+esc(x[1])+'</div></div>').join('')+'</div>'+
        '<div class="pg-head" style="margin-bottom:12px"><div><h1 style="font-size:18px">'+esc(st.exam)+' - '+esc(clsLabel(st.cls))+' '+esc(st.sec)+'</h1></div>'+
        '<div class="acts"><button class="btn-g" id="rExport">'+svg('download')+'Export CSV</button></div></div>'+
        '<div class="panel" style="padding:12px"><div class="tbl-wrap"><table class="tbl"><thead><tr>'+
        '<th class="nosort">Rank</th><th class="nosort">Roll</th><th class="nosort">Student</th><th class="nosort">Total</th><th class="nosort">Percentage</th><th class="nosort">Grade</th><th class="nosort">Result</th><th class="nosort">Report Card</th>'+
        '</tr></thead><tbody>'+
        d.rows.map((x,i)=>'<tr style="animation-delay:'+Math.min(i,12)*.03+'s"><td><b style="color:#f59e0b">'+x.rank+'</b></td><td>'+esc(x.s.roll)+'</td>'+
          '<td><div class="who"><span class="av" style="background:'+colorOf(x.s.name)+'">'+esc(initials(x.s.name))+'</span><div><b>'+esc(x.s.name)+'</b><small>'+esc(x.s.id)+'</small></div></div></td>'+
          '<td>'+x.c.tot+' / '+x.c.mt+'</td><td>'+x.c.pct+'%</td>'+
          '<td><span class="badge" style="--c:'+gradeColor(x.c.grade)+'">'+x.c.grade+'</span></td>'+
          '<td><span class="badge" style="--c:'+(x.c.pass?'#16a34a':'#e91e63')+'">'+(x.c.pass?'Pass':'Fail')+'</span></td>'+
          '<td><button class="ib e" data-v="'+i+'" title="View report card">'+svg('eye')+'</button></td></tr>').join('')+
        '</tbody></table></div></div>';
      document.querySelectorAll('#rBody [data-v]').forEach(b=>b.onclick=()=>showCard(d, +b.dataset.v));
      $('rExport').onclick = () => exportCsv(d);
    }

    function showCard(d, i){
      const x = d.rows[i], s = x.s, d0 = new Date();
      $('cBox').innerHTML =
        '<div class="rcpt" id="rcpt"><div class="rc-h"><img src="../assets/images/logo.jpeg" alt="" onerror="this.remove()"><div><b>'+esc(window.SCHOOL.name.toUpperCase())+'</b><small>'+esc(window.SCHOOL.address)+'</small></div></div>'+
        '<div class="rc-t">REPORT CARD - '+esc(st.exam.toUpperCase())+'</div>'+
        '<table class="rc-tb"><tr><td>Student Name</td><td><b>'+esc(s.name)+'</b></td><td>Admission No</td><td><b>'+esc(s.id)+'</b></td></tr>'+
        '<tr><td>Father\'s Name</td><td><b>'+esc(s.father)+'</b></td><td>Class</td><td><b>'+esc(clsLabel(s.cls))+' - '+esc(s.sec)+'</b></td></tr>'+
        '<tr><td>Roll Number</td><td><b>'+esc(s.roll)+'</b></td><td>Date</td><td><b>'+d0.getDate()+' '+MON[d0.getMonth()]+' '+d0.getFullYear()+'</b></td></tr></table>'+
        '<table class="rp-tb"><thead><tr><th>Subject</th><th>Max Marks</th><th>Marks Obtained</th><th>Grade</th></tr></thead><tbody>'+
        d.S.map(j=>{ const v = x.m[j]; return '<tr><td>'+esc(j)+'</td><td>'+d.max+'</td><td>'+v+'</td><td>'+gradeOf(v*100/d.max)+'</td></tr>'; }).join('')+
        '<tr class="tt"><td>Total</td><td>'+x.c.mt+'</td><td>'+x.c.tot+'</td><td>'+x.c.grade+'</td></tr></tbody></table>'+
        '<div class="rp-sum"><span>Percentage<b>'+x.c.pct+'%</b></span><span>Grade<b>'+x.c.grade+'</b></span><span>Rank<b>'+x.rank+' / '+d.rows.length+'</b></span>'+
        '<span>Result<b style="color:'+(x.c.pass?'#000000':'#000000')+'">'+(x.c.pass?'PASS':'FAIL')+'</b></span></div>'+
        '<div class="rc-f"><span class="sig">Class Teacher</span><span class="sig">Parent</span><span class="sig">Principal</span></div>'+
        '<p class="rp-note">Grading: A+ (90+), A (80+), B+ (70+), B (60+), C (50+), D (40+), E (below 40). Pass mark is 33% in every subject.</p></div>';
      $('cOv').classList.add('show');
    }

    function exportCsv(d){
      const rows = [['Rank','Roll','Admission No','Name'].concat(d.S).concat(['Total','Max Total','Percentage','Grade','Result'])]
        .concat(d.rows.map(x=>[x.rank,x.s.roll,x.s.id,x.s.name].concat(d.S.map(j=>x.m[j])).concat([x.c.tot,x.c.mt,x.c.pct,x.c.grade,x.c.pass?'Pass':'Fail'])));
      const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));
      a.download = 'VPM_Results_'+st.exam.replace(/\s+/g,'')+'_'+st.cls+st.sec+'.csv';
      document.body.appendChild(a); a.click(); a.remove();
      toast('CSV file downloaded');
    }

    // ================= EVENTS =================
    $('rExam').onchange = e => { st.exam = e.target.value; refresh(); };
    $('rCls').onchange = e => { st.cls = e.target.value; refresh(); };
    $('rSec').onchange = e => { st.sec = e.target.value; refresh(); };
    document.querySelectorAll('#rTabs .tab').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
    $('cClose').onclick = () => $('cOv').classList.remove('show');
    $('cPrint').onclick = () => window.print();
    $('cOv').onclick = e => { if(e.target.id==='cOv') $('cOv').classList.remove('show'); };
    document.addEventListener('keydown', e => { if(e.key==='Escape') $('cOv').classList.remove('show'); });

    refresh();
  };
})();



