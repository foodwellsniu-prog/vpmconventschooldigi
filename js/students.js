(function(){
  window.Modules = window.Modules || {};
  const KEY = 'vpmStudents';
  const CLASSES = ['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12'];
  const SECTIONS = ['A','B','C','D'];
  const COLORS = ['#1e88e5','#7c4dff','#e91e63','#f59e0b','#16a34a'];

  const SEED = [];

  const ICON = {
    plus:'<path d="M12 5v14M5 12h14"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>'
  };
  const svg = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICON[n]+'</svg>';
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clsLabel = c => isNaN(c) ? c : 'Class '+c;
  const initials = n => n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const colorOf = n => COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];

  let list = [];
  function load(){
    try{ const s = JSON.parse(localStorage.getItem(KEY)); if(Array.isArray(s)){ list=s; return; } }catch(e){}
    list = SEED.map((r,i)=>({id:'VPM-'+String(i+1).padStart(4,'0'),name:r[0],father:r[1],cls:r[2],sec:r[3],roll:r[4],gender:r[5],phone:r[6]}));
    save();
  }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(list)); }catch(e){} }
  function nextId(){
    const m = list.reduce((a,s)=>Math.max(a,parseInt(String(s.id).replace(/\D/g,''),10)||0),0);
    return 'VPM-'+String(m+1).padStart(4,'0');
  }

  Modules.students = function(root){
    load();
    const st = { q:(new URLSearchParams(location.search).get('q')||''), cls:'', gen:'', sort:'name', dir:1, page:1, per:8 };
    let editId = null, delId = null;

    root.innerHTML =
      '<div class="pg-head"><div><h1>Students</h1><p>Manage admissions and student records</p></div>'+
      '<div class="acts"><button class="btn-g" id="sExport">'+svg('download')+'Export CSV</button>'+
      '<button class="btn-p" id="sAdd">'+svg('plus')+'Add Student</button></div></div>'+
      '<div class="cards" id="sCards"></div>'+
      '<div class="tools"><div class="sbox">'+svg('search')+'<input id="sQ" placeholder="Search by name, admission no, father or phone"></div>'+
      '<select id="sCls"><option value="">All Classes</option>'+CLASSES.map(c=>'<option value="'+c+'">'+clsLabel(c)+'</option>').join('')+'</select>'+
      '<select id="sGen"><option value="">All Genders</option><option>Male</option><option>Female</option></select></div>'+
      '<div class="panel" style="padding:12px"><div class="tbl-wrap"><table class="tbl"><thead id="sHead"></thead><tbody id="sBody"></tbody></table></div>'+
      '<div class="pager" id="sPager"></div></div>'+

      '<div class="ov" id="fOv"><div class="md"><h2 id="fTitle">Add Student</h2><p class="sub" id="fSub">Fill in the student details</p>'+
      '<div class="fg">'+
        '<div class="fl full" id="fl_name"><label>Student Name</label><input id="f_name" maxlength="60"><em>Please enter the student name</em></div>'+
        '<div class="fl full" id="fl_father"><label>Father\'s Name</label><input id="f_father" maxlength="60"><em>Please enter the father\'s name</em></div>'+
        '<div class="fl"><label>Class</label><select id="f_cls">'+CLASSES.map(c=>'<option value="'+c+'">'+clsLabel(c)+'</option>').join('')+'</select></div>'+
        '<div class="fl"><label>Section</label><select id="f_sec">'+SECTIONS.map(c=>'<option>'+c+'</option>').join('')+'</select></div>'+
        '<div class="fl" id="fl_roll"><label>Roll Number</label><input id="f_roll" type="number" min="1" max="999"><em>Enter a valid roll number</em></div>'+
        '<div class="fl"><label>Gender</label><select id="f_gen"><option>Male</option><option>Female</option></select></div>'+
        '<div class="fl full" id="fl_phone"><label>Phone Number</label><input id="f_phone" maxlength="10" inputmode="numeric"><em>Enter a valid 10 digit phone number</em></div>'+
      '</div><div class="mf"><button class="btn-g" id="fCancel">Cancel</button><button class="btn-p" id="fSave">Save Student</button></div></div></div>'+

      '<div class="ov" id="dOv"><div class="md sm"><div class="warn">'+svg('alert')+'</div><h2>Delete Student</h2>'+
      '<p id="dTxt"></p><p>This action cannot be undone.</p>'+
      '<div class="mf"><button class="btn-g" id="dCancel">Cancel</button><button class="btn-d" id="dOk">Delete</button></div></div></div>'+
      '<div class="toast" id="toast"></div>';

    const $ = id => document.getElementById(id);

    function toast(msg, bad){
      const t = $('toast'); t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
      clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 2600);
    }

    function cards(){
      const boys = list.filter(s=>s.gender==='Male').length, girls = list.filter(s=>s.gender==='Female').length;
      const cl = new Set(list.map(s=>s.cls)).size;
      const data = [['Total Students',list.length,'cyan'],['Boys',boys,'violet'],['Girls',girls,'pink'],['Classes Active',cl,'gold']];
      $('sCards').innerHTML = data.map((d,i)=>
        '<div class="sc '+d[2]+'" style="animation-delay:'+(i*.1)+'s"><div class="lab">'+d[0]+'</div><div class="val" data-n="'+d[1]+'">0</div></div>').join('');
      document.querySelectorAll('#sCards .val').forEach(el=>{
        const to = +el.dataset.n; let p = 0;
        const t = setInterval(()=>{ p += .06; el.textContent = Math.round(to*Math.min(p,1)); if(p>=1) clearInterval(t); }, 25);
      });
    }

    const COLS = [['id','Adm. No'],['name','Student'],['cls','Class'],['roll','Roll'],['father',"Father's Name"],['phone','Phone'],['','Actions']];
    function head(){
      $('sHead').innerHTML = '<tr>'+COLS.map(c=> c[0] ?
        '<th data-k="'+c[0]+'">'+c[1]+'<span class="ar">'+(st.sort===c[0]?(st.dir>0?'&#9650;':'&#9660;'):'')+'</span></th>' :
        '<th class="nosort">'+c[1]+'</th>').join('')+'</tr>';
      document.querySelectorAll('#sHead th[data-k]').forEach(th=>th.onclick=()=>{
        const k = th.dataset.k; if(st.sort===k) st.dir*=-1; else { st.sort=k; st.dir=1; }
        draw();
      });
    }

    function filtered(){
      const q = st.q.toLowerCase();
      let r = list.filter(s=>(!window.vpmScope||window.vpmScope(s))&&
        (!st.cls || s.cls===st.cls) && (!st.gen || s.gender===st.gen) &&
        (!q || (s.name+' '+s.id+' '+s.father+' '+s.phone).toLowerCase().includes(q)));
      const k = st.sort;
      r.sort((a,b)=>{
        if(k==='cls'){ const o=CLASSES.indexOf(a.cls)-CLASSES.indexOf(b.cls); return (o||a.sec.localeCompare(b.sec))*st.dir; }
        if(k==='roll'){ return (a.roll-b.roll)*st.dir; }
        return String(a[k]).localeCompare(String(b[k]),undefined,{numeric:true})*st.dir;
      });
      return r;
    }

    function draw(){
      head();
      const r = filtered(), pages = Math.max(1, Math.ceil(r.length/st.per));
      if(st.page>pages) st.page = pages;
      const rows = r.slice((st.page-1)*st.per, st.page*st.per);
      $('sBody').innerHTML = rows.length ? rows.map((s,i)=>
        '<tr style="animation-delay:'+(i*.04)+'s"><td>'+esc(s.id)+'</td>'+
        '<td><div class="who"><span class="av" style="background:'+colorOf(s.name)+'">'+esc(initials(s.name))+'</span><div><b>'+esc(s.name)+'</b><small>'+esc(s.gender)+'</small></div></div></td>'+
        '<td><span class="badge" style="--c:'+colorOf(s.cls+s.sec)+'">'+esc(clsLabel(s.cls))+' - '+esc(s.sec)+'</span></td>'+
        '<td>'+esc(s.roll)+'</td><td>'+esc(s.father)+'</td><td>'+esc(s.phone)+'</td>'+
        '<td><div class="rb"><button class="ib e" data-e="'+esc(s.id)+'" title="Edit">'+svg('edit')+'</button>'+
        '<button class="ib x" data-d="'+esc(s.id)+'" title="Delete">'+svg('trash')+'</button></div></td></tr>').join('')
        : '<tr><td colspan="7"><div class="empty">No students found.</div></td></tr>';

      document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>openForm(b.dataset.e));
      document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>openDel(b.dataset.d));

      let pb = '<button '+(st.page===1?'disabled':'')+' data-p="'+(st.page-1)+'">Prev</button>';
      for(let p=1;p<=pages;p++) pb += '<button class="'+(p===st.page?'on':'')+'" data-p="'+p+'">'+p+'</button>';
      pb += '<button '+(st.page===pages?'disabled':'')+' data-p="'+(st.page+1)+'">Next</button>';
      const from = r.length ? (st.page-1)*st.per+1 : 0, to = Math.min(st.page*st.per, r.length);
      $('sPager').innerHTML = '<span>Showing '+from+' - '+to+' of '+r.length+' students</span><div class="pb">'+pb+'</div>';
      document.querySelectorAll('#sPager [data-p]').forEach(b=>b.onclick=()=>{ st.page=+b.dataset.p; draw(); });
    }

    // ----- add / edit -----
    function openForm(id){
      editId = id || null;
      const s = id ? list.find(x=>x.id===id) : null;
      $('fTitle').textContent = s ? 'Edit Student' : 'Add Student';
      $('fSub').textContent = s ? 'Admission No: '+s.id : 'Fill in the student details';
      $('f_name').value = s ? s.name : '';
      $('f_father').value = s ? s.father : '';
      $('f_cls').value = s ? s.cls : '1';
      $('f_sec').value = s ? s.sec : 'A';
      $('f_roll').value = s ? s.roll : '';
      $('f_gen').value = s ? s.gender : 'Male';
      $('f_phone').value = s ? s.phone : '';
      ['name','father','roll','phone'].forEach(k=>$('fl_'+k).classList.remove('bad'));
      $('fOv').classList.add('show');
      setTimeout(()=>$('f_name').focus(),200);
    }
    function closeForm(){ $('fOv').classList.remove('show'); }

    function saveForm(){
      const v = {
        name:$('f_name').value.trim(), father:$('f_father').value.trim(),
        cls:$('f_cls').value, sec:$('f_sec').value, roll:$('f_roll').value.trim(),
        gender:$('f_gen').value, phone:$('f_phone').value.trim()
      };
      const bad = {
        name: v.name.length<2, father: v.father.length<2,
        roll: !/^\d{1,3}$/.test(v.roll) || +v.roll<1, phone: !/^\d{10}$/.test(v.phone)
      };
      let ok = true;
      Object.keys(bad).forEach(k=>{ $('fl_'+k).classList.toggle('bad',bad[k]); if(bad[k]) ok=false; });
      if(!ok) return;
      const dup = list.some(s=>s.id!==editId && s.cls===v.cls && s.sec===v.sec && String(s.roll)===String(v.roll));
      if(dup){ toast('This roll number already exists in that class and section', true); return; }
      if(editId){
        const s = list.find(x=>x.id===editId); Object.assign(s, v);
        toast('Student updated successfully');
      } else {
        list.push(Object.assign({id:nextId()}, v));
        toast('Student added successfully');
      }
      save(); closeForm(); cards(); draw();
    }

    // ----- delete -----
    function openDel(id){
      delId = id; const s = list.find(x=>x.id===id);
      $('dTxt').textContent = 'Are you sure you want to delete '+s.name+' ('+s.id+')?';
      $('dOv').classList.add('show');
    }
    function closeDel(){ $('dOv').classList.remove('show'); }

    // ----- export -----
    function exportCsv(){
      const rows = [['Admission No','Name','Father Name','Class','Section','Roll','Gender','Phone']]
        .concat(list.map(s=>[s.id,s.name,s.father,clsLabel(s.cls),s.sec,s.roll,s.gender,s.phone]));
      const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));
      a.download = 'VPM_Students.csv'; document.body.appendChild(a); a.click(); a.remove();
      toast('CSV file downloaded');
    }

    // ----- events -----
    $('sAdd').onclick = () => openForm();
    $('sExport').onclick = exportCsv;
    $('fCancel').onclick = closeForm; $('fSave').onclick = saveForm;
    $('dCancel').onclick = closeDel;
    $('dOk').onclick = () => {
      list = list.filter(s=>s.id!==delId); save(); closeDel(); cards(); draw(); toast('Student deleted');
    };
    $('sQ').value = st.q; $('sQ').oninput = e => { st.q = e.target.value; st.page = 1; draw(); };
    $('sCls').onchange = e => { st.cls = e.target.value; st.page = 1; draw(); };
    $('sGen').onchange = e => { st.gen = e.target.value; st.page = 1; draw(); };
    $('fOv').onclick = e => { if(e.target.id==='fOv') closeForm(); };
    $('dOv').onclick = e => { if(e.target.id==='dOv') closeDel(); };
    $('f_phone').oninput = e => { e.target.value = e.target.value.replace(/\D/g,''); };
    document.addEventListener('keydown', e => {
      if(e.key==='Escape'){ closeForm(); closeDel(); }
      if(e.key==='Enter' && $('fOv').classList.contains('show') && e.target.tagName!=='BUTTON') saveForm();
    });

    cards(); draw();
  };
})();



