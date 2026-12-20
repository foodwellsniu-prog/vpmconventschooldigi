(function(){
  window.Modules = window.Modules || {};
  const KEY = 'vpmTeachers';
  const SUBJECTS = ['English','Hindi','Mathematics','Science','Social Science','Sanskrit','Computer Science','Physical Education','Art','Music','Commerce'];
  const COLORS = ['#1e88e5','#7c4dff','#e91e63','#f59e0b','#16a34a'];
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const SEED = [
    ['Rakesh Kumar Dubey','English','M.A., B.Ed.','Male','9811100001',28000,'2015-07-01'],
    ['Sunita Mishra','Hindi','M.A., B.Ed.','Female','9811100002',26000,'2016-04-01'],
    ['Anil Kumar Singh','Mathematics','M.Sc., B.Ed.','Male','9811100003',32000,'2012-07-15'],
    ['Priya Srivastava','Science','M.Sc., B.Ed.','Female','9811100004',30000,'2018-07-01'],
    ['Manoj Tiwari','Social Science','M.A., B.Ed.','Male','9811100005',25000,'2019-04-10'],
    ['Kavita Pandey','Sanskrit','M.A., B.Ed.','Female','9811100006',24000,'2017-07-01'],
    ['Deepak Yadav','Computer Science','MCA','Male','9811100007',29000,'2020-01-06'],
    ['Neha Gupta','English','M.A., B.Ed.','Female','9811100008',27000,'2021-07-01'],
    ['Vikas Maurya','Physical Education','B.P.Ed.','Male','9811100009',22000,'2014-07-01'],
    ['Pooja Verma','Art','B.F.A.','Female','9811100010',20000,'2022-04-01']
  ];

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
  const initials = n => n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const colorOf = n => COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
  const money = n => '\u20B9'+Number(n).toLocaleString('en-IN');
  const fdate = d => { const p = String(d).split('-'); return p.length===3 ? (+p[2])+' '+MON[+p[1]-1]+' '+p[0] : ''; };

  let list = [];
  function load(){
    try{ const s = JSON.parse(localStorage.getItem(KEY)); if(Array.isArray(s)){ list=s; return; } }catch(e){}
    list = SEED.map((r,i)=>({id:'TCH-'+String(i+1).padStart(4,'0'),name:r[0],subject:r[1],qual:r[2],gender:r[3],phone:r[4],salary:r[5],joined:r[6]}));
    save();
  }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(list)); }catch(e){} }
  function nextId(){
    const m = list.reduce((a,s)=>Math.max(a,parseInt(String(s.id).replace(/\D/g,''),10)||0),0);
    return 'TCH-'+String(m+1).padStart(4,'0');
  }

  Modules.teachers = function(root){
    load();
    const st = { q:(new URLSearchParams(location.search).get('q')||''), sub:'', gen:'', sort:'name', dir:1, page:1, per:8 };
    let editId = null, delId = null;

    root.innerHTML =
      '<div class="pg-head"><div><h1>Teachers</h1><p>Manage teaching staff and their records</p></div>'+
      '<div class="acts"><button class="btn-g" id="tExport">'+svg('download')+'Export CSV</button>'+
      '<button class="btn-p" id="tAdd">'+svg('plus')+'Add Teacher</button></div></div>'+
      '<div class="cards" id="tCards"></div>'+
      '<div class="tools"><div class="sbox">'+svg('search')+'<input id="tQ" placeholder="Search by name, ID, subject or phone"></div>'+
      '<select id="tSub"><option value="">All Subjects</option>'+SUBJECTS.map(c=>'<option>'+c+'</option>').join('')+'</select>'+
      '<select id="tGen"><option value="">All Genders</option><option>Male</option><option>Female</option></select></div>'+
      '<div class="panel" style="padding:12px"><div class="tbl-wrap"><table class="tbl"><thead id="tHead"></thead><tbody id="tBody"></tbody></table></div>'+
      '<div class="pager" id="tPager"></div></div>'+

      '<div class="ov" id="fOv"><div class="md"><h2 id="fTitle">Add Teacher</h2><p class="sub" id="fSub">Fill in the teacher details</p>'+
      '<div class="fg">'+
        '<div class="fl full" id="fl_name"><label>Teacher Name</label><input id="f_name" maxlength="60"><em>Please enter the teacher name</em></div>'+
        '<div class="fl"><label>Subject</label><select id="f_sub">'+SUBJECTS.map(c=>'<option>'+c+'</option>').join('')+'</select></div>'+
        '<div class="fl"><label>Gender</label><select id="f_gen"><option>Male</option><option>Female</option></select></div>'+
        '<div class="fl full" id="fl_qual"><label>Qualification</label><input id="f_qual" maxlength="60" placeholder="Example: M.Sc., B.Ed."><em>Please enter the qualification</em></div>'+
        '<div class="fl" id="fl_phone"><label>Phone Number</label><input id="f_phone" maxlength="10" inputmode="numeric"><em>Enter a valid 10 digit phone number</em></div>'+
        '<div class="fl" id="fl_salary"><label>Monthly Salary (INR)</label><input id="f_salary" type="number" min="1000" max="500000"><em>Enter a valid salary</em></div>'+
        '<div class="fl full" id="fl_joined"><label>Joining Date</label><input id="f_joined" type="date"><em>Please select the joining date</em></div>'+
      '</div><div class="mf"><button class="btn-g" id="fCancel">Cancel</button><button class="btn-p" id="fSave">Save Teacher</button></div></div></div>'+

      '<div class="ov" id="dOv"><div class="md sm"><div class="warn">'+svg('alert')+'</div><h2>Delete Teacher</h2>'+
      '<p id="dTxt"></p><p>This action cannot be undone.</p>'+
      '<div class="mf"><button class="btn-g" id="dCancel">Cancel</button><button class="btn-d" id="dOk">Delete</button></div></div></div>'+
      '<div class="toast" id="toast"></div>';

    const $ = id => document.getElementById(id);

    function toast(msg, bad){
      const t = $('toast'); t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
      clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 2600);
    }

    function cards(){
      const male = list.filter(s=>s.gender==='Male').length, female = list.filter(s=>s.gender==='Female').length;
      const pay = list.reduce((a,s)=>a+(+s.salary||0),0);
      const data = [
        ['Total Teachers',list.length,'cyan','','',0],
        ['Male',male,'violet','','',0],
        ['Female',female,'pink','','',0],
        ['Monthly Payroll',pay/100000,'gold','\u20B9',' L',2]
      ];
      $('tCards').innerHTML = data.map((d,i)=>
        '<div class="sc '+d[2]+'" style="animation-delay:'+(i*.1)+'s"><div class="lab">'+d[0]+'</div>'+
        '<div class="val" data-n="'+d[1]+'" data-pre="'+d[3]+'" data-suf="'+d[4]+'" data-dec="'+d[5]+'">0</div></div>').join('');
      document.querySelectorAll('#tCards .val').forEach(el=>{
        const to = +el.dataset.n, dec = +el.dataset.dec; let p = 0;
        const t = setInterval(()=>{ p += .06; const v = to*Math.min(p,1);
          el.textContent = el.dataset.pre+(dec?v.toFixed(dec):Math.round(v))+el.dataset.suf;
          if(p>=1) clearInterval(t); }, 25);
      });
    }

    const COLS = [['id','ID'],['name','Teacher'],['subject','Subject'],['qual','Qualification'],['phone','Phone'],['salary','Salary'],['','Actions']];
    function head(){
      $('tHead').innerHTML = '<tr>'+COLS.map(c=> c[0] ?
        '<th data-k="'+c[0]+'">'+c[1]+'<span class="ar">'+(st.sort===c[0]?(st.dir>0?'&#9650;':'&#9660;'):'')+'</span></th>' :
        '<th class="nosort">'+c[1]+'</th>').join('')+'</tr>';
      document.querySelectorAll('#tHead th[data-k]').forEach(th=>th.onclick=()=>{
        const k = th.dataset.k; if(st.sort===k) st.dir*=-1; else { st.sort=k; st.dir=1; }
        draw();
      });
    }

    function filtered(){
      const q = st.q.toLowerCase();
      let r = list.filter(s=>
        (!st.sub || s.subject===st.sub) && (!st.gen || s.gender===st.gen) &&
        (!q || (s.name+' '+s.id+' '+s.subject+' '+s.phone).toLowerCase().includes(q)));
      const k = st.sort;
      r.sort((a,b)=>{
        if(k==='salary') return (a.salary-b.salary)*st.dir;
        return String(a[k]).localeCompare(String(b[k]),undefined,{numeric:true})*st.dir;
      });
      return r;
    }

    function draw(){
      head();
      const r = filtered(), pages = Math.max(1, Math.ceil(r.length/st.per));
      if(st.page>pages) st.page = pages;
      const rows = r.slice((st.page-1)*st.per, st.page*st.per);
      $('tBody').innerHTML = rows.length ? rows.map((s,i)=>
        '<tr style="animation-delay:'+(i*.04)+'s"><td>'+esc(s.id)+'</td>'+
        '<td><div class="who"><span class="av" style="background:'+colorOf(s.name)+'">'+esc(initials(s.name))+'</span><div><b>'+esc(s.name)+'</b><small>Joined '+esc(fdate(s.joined))+'</small></div></div></td>'+
        '<td><span class="badge" style="--c:'+colorOf(s.subject)+'">'+esc(s.subject)+'</span></td>'+
        '<td>'+esc(s.qual)+'</td><td>'+esc(s.phone)+'</td><td>'+esc(money(s.salary))+'</td>'+
        '<td><div class="rb"><button class="ib e" data-e="'+esc(s.id)+'" title="Edit">'+svg('edit')+'</button>'+
        '<button class="ib x" data-d="'+esc(s.id)+'" title="Delete">'+svg('trash')+'</button></div></td></tr>').join('')
        : '<tr><td colspan="7"><div class="empty">No teachers found.</div></td></tr>';

      document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>openForm(b.dataset.e));
      document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>openDel(b.dataset.d));

      let pb = '<button '+(st.page===1?'disabled':'')+' data-p="'+(st.page-1)+'">Prev</button>';
      for(let p=1;p<=pages;p++) pb += '<button class="'+(p===st.page?'on':'')+'" data-p="'+p+'">'+p+'</button>';
      pb += '<button '+(st.page===pages?'disabled':'')+' data-p="'+(st.page+1)+'">Next</button>';
      const from = r.length ? (st.page-1)*st.per+1 : 0, to = Math.min(st.page*st.per, r.length);
      $('tPager').innerHTML = '<span>Showing '+from+' - '+to+' of '+r.length+' teachers</span><div class="pb">'+pb+'</div>';
      document.querySelectorAll('#tPager [data-p]').forEach(b=>b.onclick=()=>{ st.page=+b.dataset.p; draw(); });
    }

    function openForm(id){
      editId = id || null;
      const s = id ? list.find(x=>x.id===id) : null;
      $('fTitle').textContent = s ? 'Edit Teacher' : 'Add Teacher';
      $('fSub').textContent = s ? 'Employee ID: '+s.id : 'Fill in the teacher details';
      $('f_name').value = s ? s.name : '';
      $('f_sub').value = s ? s.subject : SUBJECTS[0];
      $('f_gen').value = s ? s.gender : 'Male';
      $('f_qual').value = s ? s.qual : '';
      $('f_phone').value = s ? s.phone : '';
      $('f_salary').value = s ? s.salary : '';
      $('f_joined').value = s ? s.joined : new Date().toISOString().slice(0,10);
      ['name','qual','phone','salary','joined'].forEach(k=>$('fl_'+k).classList.remove('bad'));
      $('fOv').classList.add('show');
      setTimeout(()=>$('f_name').focus(),200);
    }
    function closeForm(){ $('fOv').classList.remove('show'); }

    function saveForm(){
      const v = {
        name:$('f_name').value.trim(), subject:$('f_sub').value, gender:$('f_gen').value,
        qual:$('f_qual').value.trim(), phone:$('f_phone').value.trim(),
        salary:+$('f_salary').value, joined:$('f_joined').value
      };
      const bad = {
        name: v.name.length<2, qual: v.qual.length<2, phone: !/^\d{10}$/.test(v.phone),
        salary: !(v.salary>=1000 && v.salary<=500000), joined: !v.joined
      };
      let ok = true;
      Object.keys(bad).forEach(k=>{ $('fl_'+k).classList.toggle('bad',bad[k]); if(bad[k]) ok=false; });
      if(!ok) return;
      if(list.some(s=>s.id!==editId && s.phone===v.phone)){ toast('This phone number is already used by another teacher', true); return; }
      if(editId){
        Object.assign(list.find(x=>x.id===editId), v);
        toast('Teacher updated successfully');
      } else {
        list.push(Object.assign({id:nextId()}, v));
        toast('Teacher added successfully');
      }
      save(); closeForm(); cards(); draw();
    }

    function openDel(id){
      delId = id; const s = list.find(x=>x.id===id);
      $('dTxt').textContent = 'Are you sure you want to delete '+s.name+' ('+s.id+')?';
      $('dOv').classList.add('show');
    }
    function closeDel(){ $('dOv').classList.remove('show'); }

    function exportCsv(){
      const rows = [['Employee ID','Name','Subject','Qualification','Gender','Phone','Salary','Joining Date']]
        .concat(list.map(s=>[s.id,s.name,s.subject,s.qual,s.gender,s.phone,s.salary,s.joined]));
      const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));
      a.download = 'VPM_Teachers.csv'; document.body.appendChild(a); a.click(); a.remove();
      toast('CSV file downloaded');
    }

    $('tAdd').onclick = () => openForm();
    $('tExport').onclick = exportCsv;
    $('fCancel').onclick = closeForm; $('fSave').onclick = saveForm;
    $('dCancel').onclick = closeDel;
    $('dOk').onclick = () => { list = list.filter(s=>s.id!==delId); save(); closeDel(); cards(); draw(); toast('Teacher deleted'); };
    $('tQ').value = st.q; $('tQ').oninput = e => { st.q = e.target.value; st.page = 1; draw(); };
    $('tSub').onchange = e => { st.sub = e.target.value; st.page = 1; draw(); };
    $('tGen').onchange = e => { st.gen = e.target.value; st.page = 1; draw(); };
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


