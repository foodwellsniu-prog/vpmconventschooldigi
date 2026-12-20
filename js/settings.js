(function(){
  window.Modules = window.Modules || {};
  const DEFPW = { admin:'vpm@123', teacher:'teacher@123', student:'student@123', parent:'parent@123' };
  const EXCL = ['vpmRemember','vpmPasswords','vpmUsers'];
  const TABS = [['school','School Profile'],['notices','Notices and Events'],['data','Backup and Data']];
  const TAGS = ['General','Important','Result','Fees','Meeting','Holiday'];
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const ICON = {
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>'
  };
  const svg = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICON[n]+'</svg>';
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const z = n => String(n).padStart(2,'0');
  const localDate = d => d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
  const fdate = d => { const p = String(d).split('-'); return p.length===3 ? (+p[2])+' '+MON[+p[1]-1]+' '+p[0] : ''; };
  function read(k, def){ try{ const s = JSON.parse(localStorage.getItem(k)); return s==null ? def : s; }catch(e){ return def; } }
  function write(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
  const arr = v => Array.isArray(v) ? v : [];
  function dataKeys(){
    const a = [];
    for(let i=0;i<localStorage.length;i++){ const k = localStorage.key(i); if(k && k.indexOf('vpm')===0 && EXCL.indexOf(k)<0) a.push(k); }
    return a;
  }

  Modules.settings = function(root){
    if(sessionStorage.getItem('vpmRole')!=='Admin'){
      root.innerHTML = '<div class="soon"><div class="ring"></div><h2>ACCESS RESTRICTED</h2><p>Only the Admin can open Settings.</p></div>';
      return;
    }
    const $ = id => document.getElementById(id);
    const today = localDate(new Date());
    let tab = 'school', mAction = null, mNeed = null;

    root.innerHTML =
      '<div class="pg-head"><div><h1>Settings</h1><p>Manage school profile, notices, security and data</p></div></div>'+
      '<div class="tabs" id="sTabs">'+TABS.map(t=>'<button class="tab" data-t="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>'+
      '<div id="sBody"></div>'+
      '<input type="file" id="fileIn" accept=".json,application/json" style="display:none">'+
      '<div class="ov" id="mOv"><div class="md sm"><div class="warn">'+svg('alert')+'</div><h2 id="mT"></h2><p id="mX"></p>'+
      '<div class="fl" id="mWrap" style="display:none;margin-top:12px;text-align:left"><label id="mL"></label><input id="mI" autocomplete="off"></div>'+
      '<div class="mf"><button class="btn-g" id="mC">Cancel</button><button class="btn-d" id="mOk"></button></div></div></div>'+
      '<div class="toast" id="toast"></div>';

    function toast(msg, bad){
      const t = $('toast'); t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
      clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 3000);
    }
    function setTab(t){
      tab = t;
      document.querySelectorAll('#sTabs .tab').forEach(b=>b.classList.toggle('on', b.dataset.t===t));
      if(t==='school') vSchool(); else if(t==='notices') vNotices(); else if(t==='security') vSecurity(); else vData();
    }

    // ================= SCHOOL =================
    function vSchool(){
      const s = window.SCHOOL;
      $('sBody').innerHTML =
        '<div class="panel"><h3>School Profile</h3><p class="sub" style="font-size:13px;opacity:.6;margin-bottom:18px">The name and address appear on the sidebar, dashboard, fee receipts and report cards.</p>'+
        '<div class="fg">'+
        '<div class="fl full" id="fl_nm"><label>School Name</label><input id="p_nm" maxlength="60"><em>Please enter the school name</em></div>'+
        '<div class="fl" id="fl_sh"><label>Short Name</label><input id="p_sh" maxlength="12"><em>Enter a short name (up to 12 characters)</em></div>'+
        '<div class="fl" id="fl_se"><label>Academic Session</label><input id="p_se" maxlength="7" placeholder="2026-27"><em>Use the format 2026-27</em></div>'+
        '<div class="fl full" id="fl_ad"><label>Address</label><input id="p_ad" maxlength="90"><em>Please enter the address</em></div></div>'+
        '<div class="mf"><button class="btn-p" id="pSave">'+svg('save')+'Save Profile</button></div></div>';
      $('p_nm').value = s.name; $('p_sh').value = s.short; $('p_se').value = s.session; $('p_ad').value = s.address;
      $('pSave').onclick = () => {
        const v = { name:$('p_nm').value.trim(), short:$('p_sh').value.trim(), session:$('p_se').value.trim(), address:$('p_ad').value.trim() };
        const bad = { nm:v.name.length<3, sh:v.short.length<1, se:!/^\d{4}-\d{2}$/.test(v.session), ad:v.address.length<3 };
        let ok = true;
        Object.keys(bad).forEach(k=>{ $('fl_'+k).classList.toggle('bad', bad[k]); if(bad[k]) ok = false; });
        if(!ok) return;
        if(!write('vpmSchool', v)){ toast('Could not save data', true); return; }
        window.SCHOOL = Object.assign({}, window.SCHOOL, v);
        const b = document.querySelector('.brand b'), sm = document.querySelector('.brand small');
        if(b) b.textContent = v.short;
        if(sm) sm.textContent = (v.name.replace(v.short,'').trim() || v.name).toUpperCase();
        toast('School profile saved');
      };
    }

    // ================= NOTICES + EVENTS =================
    function vNotices(){
      $('sBody').innerHTML =
        '<div class="two">'+
        '<div class="panel"><h3>Notice Board</h3><div class="fg">'+
          '<div class="fl full" id="fl_nt"><label>Title</label><input id="n_t" maxlength="60"><em>Please enter a title</em></div>'+
          '<div class="fl" id="fl_nd"><label>Description</label><input id="n_d" maxlength="90"><em>Please enter a short description</em></div>'+
          '<div class="fl"><label>Tag</label><select id="n_g">'+TAGS.map(t=>'<option>'+t+'</option>').join('')+'</select></div></div>'+
          '<div class="mf"><button class="btn-p" id="nAdd">'+svg('plus')+'Add Notice</button></div>'+
          '<ul class="list" id="nList" style="margin-top:14px"></ul></div>'+
        '<div class="panel"><h3>Events</h3><div class="fg">'+
          '<div class="fl" id="fl_et"><label>Event Name</label><input id="e_t" maxlength="60"><em>Please enter the event name</em></div>'+
          '<div class="fl" id="fl_ed"><label>Date</label><input type="date" id="e_d" min="'+today+'"><em>Select today or a future date</em></div></div>'+
          '<div class="mf"><button class="btn-p" id="eAdd">'+svg('plus')+'Add Event</button></div>'+
          '<ul class="list" id="eList" style="margin-top:14px"></ul></div></div>';
      drawLists();
      $('nAdd').onclick = () => {
        const t = $('n_t').value.trim(), d = $('n_d').value.trim();
        $('fl_nt').classList.toggle('bad', t.length<2); $('fl_nd').classList.toggle('bad', d.length<2);
        if(t.length<2 || d.length<2) return;
        const ns = arr(read('vpmNotices',[])); ns.unshift({ t:t, d:d, tag:$('n_g').value });
        if(!write('vpmNotices', ns)){ toast('Could not save data', true); return; }
        $('n_t').value = ''; $('n_d').value = ''; drawLists(); toast('Notice added');
      };
      $('eAdd').onclick = () => {
        const t = $('e_t').value.trim(), d = $('e_d').value;
        const bt = t.length<2, bd = !d || d<today;
        $('fl_et').classList.toggle('bad', bt); $('fl_ed').classList.toggle('bad', bd);
        if(bt || bd) return;
        const es = arr(read('vpmEvents',[])); es.push({ t:t, date:d }); es.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
        if(!write('vpmEvents', es)){ toast('Could not save data', true); return; }
        $('e_t').value = ''; $('e_d').value = ''; drawLists(); toast('Event added');
      };
    }
    function drawLists(){
      const ns = arr(read('vpmNotices',[])), es = arr(read('vpmEvents',[])).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
      $('nList').innerHTML = ns.length ? ns.map((n,i)=>
        '<li><div><b>'+esc(n.t)+'</b><small>'+esc(n.d)+'</small></div><span class="tag">'+esc(n.tag)+'</span>'+
        '<button class="ib x" style="margin-left:10px" data-dn="'+i+'" title="Delete">'+svg('trash')+'</button></li>').join('')
        : '<li><div><small>No notices yet.</small></div></li>';
      $('eList').innerHTML = es.length ? es.map((e,i)=>
        '<li><div><b>'+esc(e.t)+'</b><small>'+esc(fdate(e.date))+(e.date<today?' (past)':'')+'</small></div>'+
        '<button class="ib x" style="margin-left:auto" data-de="'+i+'" title="Delete">'+svg('trash')+'</button></li>').join('')
        : '<li><div><small>No events yet.</small></div></li>';
      document.querySelectorAll('[data-dn]').forEach(b=>b.onclick=()=>{
        const a = arr(read('vpmNotices',[])); a.splice(+b.dataset.dn,1); write('vpmNotices',a); drawLists(); toast('Notice deleted');
      });
      document.querySelectorAll('[data-de]').forEach(b=>b.onclick=()=>{
        const a = arr(read('vpmEvents',[])).slice().sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:0); a.splice(+b.dataset.de,1); write('vpmEvents',a); drawLists(); toast('Event deleted');
      });
    }

    // ================= SECURITY =================
    function vSecurity(){
      const user = sessionStorage.getItem('vpmUser') || 'admin';
      $('sBody').innerHTML =
        '<div class="panel" style="max-width:520px"><h3>Change Password</h3><p class="sub" style="font-size:13px;opacity:.6;margin-bottom:18px">Logged in as <b>'+esc(user)+'</b></p>'+
        '<div class="fg">'+
        '<div class="fl full" id="fl_cp"><label>Current Password</label><input type="password" id="s_c" autocomplete="off"><em>Current password is incorrect</em></div>'+
        '<div class="fl full" id="fl_np"><label>New Password</label><input type="password" id="s_n" autocomplete="off"><em>Use at least 6 characters</em></div>'+
        '<div class="fl full" id="fl_rp"><label>Confirm New Password</label><input type="password" id="s_r" autocomplete="off"><em>Passwords do not match</em></div></div>'+
        '<div class="mf"><button class="btn-p" id="sSave">'+svg('save')+'Update Password</button></div></div>';
      $('sSave').onclick = () => {
        const pw = read('vpmPasswords',{}), cur = (pw && pw[user]) || DEFPW[user];
        const c = $('s_c').value, n = $('s_n').value, r = $('s_r').value;
        const b = { cp:c!==cur, np:n.length<6, rp:n!==r };
        Object.keys(b).forEach(k=>$('fl_'+k).classList.toggle('bad', b[k]));
        if(b.cp || b.np || b.rp) return;
        const all = (pw && typeof pw==='object') ? pw : {}; all[user] = n;
        if(!write('vpmPasswords', all)){ toast('Could not save data', true); return; }
        $('s_c').value = ''; $('s_n').value = ''; $('s_r').value = '';
        toast('Password updated. Use the new password at your next login.');
      };
    }

    // ================= DATA =================
    function vData(){
      const keys = dataKeys();
      let size = 0; keys.forEach(k=>{ size += (localStorage.getItem(k)||'').length; });
      const cards = [['Students',arr(read('vpmStudents',[])).length,'cyan'],['Teachers',arr(read('vpmTeachers',[])).length,'violet'],
        ['Fee Receipts',arr(read('vpmFees',[])).length,'gold'],['Storage Used',(size/1024).toFixed(1)+' KB','green']];
      $('sBody').innerHTML =
        '<div class="cards">'+cards.map((d,i)=>'<div class="sc '+d[2]+'" style="animation-delay:'+i*.08+'s"><div class="lab">'+d[0]+'</div><div class="val" style="font-size:26px">'+d[1]+'</div></div>').join('')+'</div>'+
        '<div class="panel"><h3>Data Management</h3>'+
        '<div class="dz"><div><b>Download Backup</b><small>Saves all students, teachers, attendance, fees, results, notices and settings in one file. Passwords are not included.</small></div>'+
          '<button class="btn-p" id="bDown">'+svg('download')+'Download Backup</button></div>'+
        '<div class="dz"><div><b>Restore from Backup</b><small>Select a backup file. This replaces all current data.</small></div>'+
          '<button class="btn-g" id="bUp">'+svg('upload')+'Choose Backup File</button></div>'+
        '<div class="dz danger"><div><b>Reset All Data</b><small>Deletes everything, including the sample students and teachers, so you can start with real school data.</small></div>'+
          '<button class="btn-d" id="bReset">'+svg('trash')+'Reset All Data</button></div></div>';
      $('bDown').onclick = backup;
      $('bUp').onclick = () => $('fileIn').click();
      $('bReset').onclick = () => openModal({ title:'Reset All Data', text:'All students, teachers, attendance, fees and results will be permanently deleted. Download a backup first if you may need this data.', ok:'Reset Everything', need:'RESET', run:doReset });
    }
    function backup(){
      const data = {}; dataKeys().forEach(k=>{ data[k] = localStorage.getItem(k); });
      const out = { app:'SchoolVerse', version:1, created:new Date().toISOString(), data:data };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));
      a.download = 'VPM_Backup_'+today+'.json'; document.body.appendChild(a); a.click(); a.remove();
      toast('Backup downloaded');
    }
    function doReset(){
      dataKeys().forEach(k=>localStorage.removeItem(k));
      write('vpmStudents', []); write('vpmTeachers', []);
      toast('All data has been reset'); setTimeout(()=>location.reload(), 900);
    }
    function parseBackup(text){
      let o; try{ o = JSON.parse(text); }catch(e){ return { err:'This file is not a valid backup.' }; }
      if(!o || o.app!=='SchoolVerse' || !o.data || typeof o.data!=='object') return { err:'This is not a SchoolVerse backup file.' };
      const clean = {};
      const ks = Object.keys(o.data);
      for(const k of ks){
        if(k.indexOf('vpm')!==0 || EXCL.indexOf(k)>=0) continue;
        if(typeof o.data[k]!=='string') return { err:'The backup file is damaged.' };
        try{ JSON.parse(o.data[k]); }catch(e){ return { err:'The backup file is damaged.' }; }
        clean[k] = o.data[k];
      }
      if(!Object.keys(clean).length) return { err:'The backup file has no data.' };
      return { data:clean, created:o.created };
    }
    function doRestore(data){
      const snap = dataKeys().map(k=>[k, localStorage.getItem(k)]);
      try{
        dataKeys().forEach(k=>localStorage.removeItem(k));
        Object.keys(data).forEach(k=>localStorage.setItem(k, data[k]));
      }catch(e){
        dataKeys().forEach(k=>localStorage.removeItem(k));
        snap.forEach(p=>localStorage.setItem(p[0], p[1]));
        toast('Restore failed. Your current data was kept.', true); return;
      }
      toast('Backup restored successfully'); setTimeout(()=>location.reload(), 900);
    }

    // ================= MODAL =================
    function openModal(c){
      $('mT').textContent = c.title; $('mX').textContent = c.text; $('mOk').textContent = c.ok; mAction = c.run; mNeed = c.need || null;
      if(mNeed){ $('mWrap').style.display = 'block'; $('mL').textContent = 'Type '+mNeed+' to confirm'; $('mI').value = ''; $('mOk').disabled = true; }
      else { $('mWrap').style.display = 'none'; $('mOk').disabled = false; }
      $('mOv').classList.add('show'); if(mNeed) setTimeout(()=>$('mI').focus(), 200);
    }
    function closeModal(){ $('mOv').classList.remove('show'); }

    // ================= EVENTS =================
    document.querySelectorAll('#sTabs .tab').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
    $('mC').onclick = closeModal;
    $('mI').oninput = e => { $('mOk').disabled = e.target.value.trim()!==mNeed; };
    $('mOk').onclick = () => {
      if(mNeed && $('mI').value.trim()!==mNeed) return;
      const f = mAction; closeModal(); if(f) f();
    };
    $('mOv').onclick = e => { if(e.target.id==='mOv') closeModal(); };
    document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });
    $('fileIn').onchange = e => {
      const f = e.target.files[0]; e.target.value = ''; if(!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const p = parseBackup(String(rd.result));
        if(p.err){ toast(p.err, true); return; }
        const when = p.created ? new Date(p.created).toLocaleString() : 'unknown date';
        openModal({ title:'Restore Backup', text:'Backup created on '+when+' with '+Object.keys(p.data).length+' data items. Restoring will replace all current data.', ok:'Restore Backup', run:()=>doRestore(p.data) });
      };
      rd.onerror = () => toast('Could not read the file', true);
      rd.readAsText(f);
    };

    setTab('school');
  };
})();


