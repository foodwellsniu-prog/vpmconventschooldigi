(function(){
  window.Modules = window.Modules || {};
  const SK = 'vpmStudents', AK = 'vpmAttendance';
  const CLASSES = ['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12'];
  const SECTIONS = ['A','B','C','D'];
  const COLORS = ['#1e88e5','#7c4dff','#e91e63','#f59e0b','#16a34a'];
  const ICON = {
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    check:'<path d="M20 6L9 17l-5-5"/>',
    download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'
  };
  const svg = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICON[n]+'</svg>';
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clsLabel = c => isNaN(c) ? c : 'Class '+c;
  const initials = n => n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const colorOf = n => COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
  const z = n => String(n).padStart(2,'0');
  const localDate = d => d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());

  function students(){
    try{ const s = JSON.parse(localStorage.getItem(SK)); return Array.isArray(s) ? s : []; }catch(e){ return []; }
  }
  function loadStore(){
    try{ const s = JSON.parse(localStorage.getItem(AK)); return (s && typeof s==='object') ? s : {}; }catch(e){ return {}; }
  }

  Modules.attendance = function(root){
    const all = students().filter(s=>!window.vpmScope||window.vpmScope(s));
    const store = loadStore();
    const today = localDate(new Date());

    if(!all.length){
      root.innerHTML = '<div class="soon"><div class="ring"></div><h2>NO STUDENTS FOUND</h2><p>Please open the Students page once, then come back here.</p></div>';
      return;
    }

    const used = CLASSES.filter(c=>all.some(s=>s.cls===c));
    const st = { cls: used[0], sec: (window.vpmSecs?window.vpmSecs(SECTIONS):SECTIONS)[0], date: today, month: today.slice(0,7), marks: {} };
    const $ = id => document.getElementById(id);
    const keyOf = () => st.date+'|'+st.cls+'|'+st.sec;
    const roster = () => all.filter(s=>s.cls===st.cls && s.sec===st.sec).sort((a,b)=>(+a.roll)-(+b.roll));

    root.innerHTML =
      '<div class="pg-head"><div><h1>Attendance</h1><p>Mark daily attendance and view monthly reports</p></div>'+
      '<div class="acts"><button class="btn-g" id="aAll">'+svg('check')+'Mark All Present</button>'+
      '<button class="btn-p" id="aSave">'+svg('save')+'Save Attendance</button></div></div>'+
      '<div class="tools">'+
        '<select id="aCls">'+used.map(c=>'<option value="'+c+'">'+clsLabel(c)+'</option>').join('')+'</select>'+
        '<select id="aSec">'+(window.vpmSecs?window.vpmSecs(SECTIONS):SECTIONS).map(c=>'<option>'+c+'</option>').join('')+'</select>'+
        '<input type="date" id="aDate" max="'+today+'" value="'+today+'">'+
      '</div>'+
      '<div class="cards" id="aCards"></div>'+
      '<div class="panel" style="padding:12px"><div class="att-st" id="aStatus"></div><div id="aList"></div></div>'+
      '<div class="pg-head" style="margin-top:30px"><div><h1 style="font-size:20px">Monthly Report</h1><p>Attendance summary for the selected class and section</p></div>'+
      '<div class="acts"><input type="month" id="aMonth" class="mon-in" max="'+today.slice(0,7)+'" value="'+st.month+'">'+
      '<button class="btn-g" id="aExport">'+svg('download')+'Export CSV</button></div></div>'+
      '<div class="panel" style="padding:12px"><div class="tbl-wrap"><table class="tbl"><thead><tr>'+
      '<th class="nosort">Roll</th><th class="nosort">Student</th><th class="nosort">Present</th><th class="nosort">Absent</th><th class="nosort">Late</th><th class="nosort">Working Days</th><th class="nosort">Attendance</th>'+
      '</tr></thead><tbody id="aReport"></tbody></table></div></div>'+
      '<div class="toast" id="toast"></div>';

    function toast(msg, bad){
      const t = $('toast'); t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
      clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 2600);
    }

    function loadMarks(){
      const saved = store[keyOf()];
      st.marks = saved ? Object.assign({}, saved) : {};
      $('aStatus').innerHTML = saved ? '<span class="st-ok">Attendance already saved for this date. You can edit and save again.</span>'
                                    : '<span class="st-no">Not marked yet for this date.</span>';
    }

    function cards(){
      const r = roster();
      const cnt = v => r.filter(s=>st.marks[s.id]===v).length;
      const data = [['Total Students',r.length,'cyan'],['Present',cnt('P'),'green'],['Absent',cnt('A'),'pink'],['Late',cnt('L'),'gold']];
      $('aCards').innerHTML = data.map(d=>'<div class="sc '+d[2]+'"><div class="lab">'+d[0]+'</div><div class="val">'+d[1]+'</div></div>').join('');
    }

    function list(){
      const r = roster();
      if(!r.length){ $('aList').innerHTML = '<div class="empty">No students in '+esc(clsLabel(st.cls))+' - '+esc(st.sec)+'.</div>'; return; }
      $('aList').innerHTML = r.map((s,i)=>{
        const m = st.marks[s.id];
        return '<div class="att-row" style="animation-delay:'+(i*.03)+'s">'+
          '<span class="roll">'+esc(s.roll)+'</span>'+
          '<div class="who"><span class="av" style="background:'+colorOf(s.name)+'">'+esc(initials(s.name))+'</span><div><b>'+esc(s.name)+'</b><small>'+esc(s.id)+'</small></div></div>'+
          '<div class="seg">'+
            '<button class="sp'+(m==='P'?' on':'')+'" data-s="'+esc(s.id)+'" data-v="P">Present</button>'+
            '<button class="sa'+(m==='A'?' on':'')+'" data-s="'+esc(s.id)+'" data-v="A">Absent</button>'+
            '<button class="sl'+(m==='L'?' on':'')+'" data-s="'+esc(s.id)+'" data-v="L">Late</button>'+
          '</div></div>';
      }).join('');
      document.querySelectorAll('#aList [data-s]').forEach(b=>b.onclick=()=>{
        st.marks[b.dataset.s] = b.dataset.v; cards(); list();
      });
    }

    function report(){
      const r = roster(), suffix = '|'+st.cls+'|'+st.sec;
      const days = Object.keys(store).filter(k=>k.startsWith(st.month) && k.endsWith(suffix));
      const rows = r.map(s=>{
        let p=0,a=0,l=0;
        days.forEach(k=>{ const v = store[k][s.id]; if(v==='P')p++; else if(v==='A')a++; else if(v==='L')l++; });
        const tot = p+a+l, pct = tot ? Math.round((p+l)*1000/tot)/10 : null;
        return {s:s,p:p,a:a,l:l,tot:tot,pct:pct};
      });
      report.rows = rows; report.days = days.length;
      $('aReport').innerHTML = rows.length ? rows.map(x=>{
        const c = x.pct===null ? '#e91e63' : x.pct>=90 ? '#16a34a' : x.pct>=75 ? '#f59e0b' : '#e91e63';
        return '<tr><td>'+esc(x.s.roll)+'</td>'+
          '<td><div class="who"><span class="av" style="background:'+colorOf(x.s.name)+'">'+esc(initials(x.s.name))+'</span><b>'+esc(x.s.name)+'</b></div></td>'+
          '<td>'+x.p+'</td><td>'+x.a+'</td><td>'+x.l+'</td><td>'+x.tot+'</td>'+
          '<td><span class="badge" style="--c:'+c+'">'+(x.pct===null?'No data':x.pct+'%')+'</span></td></tr>';
      }).join('') : '<tr><td colspan="7"><div class="empty">No students in this class and section.</div></td></tr>';
    }

    function refresh(){ loadMarks(); cards(); list(); report(); }

    function saveDay(){
      const r = roster();
      if(!r.length){ toast('There are no students to save', true); return; }
      if(r.some(s=>!st.marks[s.id])){ toast('Please mark every student before saving', true); return; }
      const clean = {}; r.forEach(s=>clean[s.id]=st.marks[s.id]);
      store[keyOf()] = clean;
      try{ localStorage.setItem(AK, JSON.stringify(store)); }catch(e){ toast('Could not save data', true); return; }
      toast('Attendance saved successfully');
      loadMarks(); report();
    }

    function exportCsv(){
      report();
      const rows = [['Roll','Name','Admission No','Present','Absent','Late','Working Days','Attendance %']]
        .concat(report.rows.map(x=>[x.s.roll,x.s.name,x.s.id,x.p,x.a,x.l,x.tot,x.pct===null?'':x.pct]));
      const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));
      a.download = 'VPM_Attendance_'+st.cls+st.sec+'_'+st.month+'.csv';
      document.body.appendChild(a); a.click(); a.remove();
      toast('CSV file downloaded');
    }

    $('aCls').onchange = e => { st.cls = e.target.value; refresh(); };
    $('aSec').onchange = e => { st.sec = e.target.value; refresh(); };
    $('aDate').onchange = e => {
      if(!e.target.value){ e.target.value = st.date; return; }
      if(e.target.value > today){ toast('Future dates cannot be marked', true); e.target.value = st.date; return; }
      st.date = e.target.value; refresh();
    };
    $('aMonth').onchange = e => { if(e.target.value){ st.month = e.target.value; report(); } };
    $('aAll').onclick = () => { roster().forEach(s=>st.marks[s.id]='P'); cards(); list(); };
    $('aSave').onclick = saveDay;
    $('aExport').onclick = exportCsv;

    refresh();
  };
})();


