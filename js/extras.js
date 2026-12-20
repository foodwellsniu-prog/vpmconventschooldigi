(function(){
  const role = sessionStorage.getItem('vpmRole') || '', uname = sessionStorage.getItem('vpmUser') || '';
  const fname = sessionStorage.getItem('vpmName') || role || 'User';
  const isAdmin = role === 'Admin';
  const top = document.getElementById('topbar'); if(!top) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rd = (k,d) => { try{ const s = JSON.parse(localStorage.getItem(k)); return s==null?d:s; }catch(e){ return d; } };
  const arr = v => Array.isArray(v) ? v : [];
  const obj = v => (v && typeof v==='object' && !Array.isArray(v)) ? v : {};
  const z = n => String(n).padStart(2,'0');
  const clsL = c => isNaN(c) ? c : 'Class '+c;
  const ymd = () => { const d = new Date(); return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()); };
  const DEF = {'Nursery':600,'LKG':600,'UKG':700,'1':800,'2':800,'3':850,'4':850,'5':900,'6':1000,'7':1000,'8':1100,'9':1300,'10':1300,'11':1500,'12':1500};

  document.body.classList.add('role-'+role.toLowerCase());
  if(!isAdmin) document.body.classList.add('vpm-ro');

  // ----- identity -----
  const chip = top.querySelector('.user');
  if(chip){
    const i = chip.querySelector('i'), sp = chip.querySelector('span');
    if(i) i.textContent = fname.charAt(0).toUpperCase();
    if(sp) sp.textContent = fname+' ('+role+')';
    chip.style.cursor = 'pointer'; chip.title = 'My account';
  }
  const em = document.querySelector('.hello h1 em'); if(em) em.textContent = fname;

  // ----- toast -----
  const tEl = document.createElement('div'); tEl.className = 'toast'; document.body.appendChild(tEl);
  function toast(m, bad){ tEl.textContent = m; tEl.className = 'toast show'+(bad?' err':''); clearTimeout(tEl._h); tEl._h = setTimeout(()=>tEl.classList.remove('show'), 4000); }

  // ================= SEARCH =================
  const gs = document.createElement('div'); gs.className = 'gs';
  gs.innerHTML = '<input id="gsIn" type="text" autocomplete="off" placeholder="Search students, teachers, receipts (Ctrl+K)"><div class="gs-res" id="gsRes"></div>';
  top.insertBefore(gs, top.querySelector('.clk') || null);
  const gin = $('gsIn'), gres = $('gsRes');
  function search(q){
    q = q.trim().toLowerCase(); const out = []; if(q.length<2) return out;
    const sc = window.vpmScope;
    arr(rd('vpmStudents',[])).filter(s=>!sc||sc(s)).filter(s=>(s.name+' '+s.id+' '+s.father+' '+s.phone+' '+clsL(s.cls)+' '+s.sec).toLowerCase().includes(q)).slice(0,6)
      .forEach(s=>out.push({g:'Students',t:s.name,d:s.id+' - '+clsL(s.cls)+' '+s.sec+' - '+s.father,h:'students.html?q='+encodeURIComponent(s.id)}));
    if(isAdmin) arr(rd('vpmTeachers',[])).filter(t=>(t.name+' '+t.id+' '+t.subject+' '+t.phone).toLowerCase().includes(q)).slice(0,4)
      .forEach(t=>out.push({g:'Teachers',t:t.name,d:t.id+' - '+t.subject,h:'teachers.html?q='+encodeURIComponent(t.id)}));
    if(isAdmin || role==='Accountant') arr(rd('vpmFees',[])).filter(p=>(p.rcpt+' '+p.name+' '+p.sid).toLowerCase().includes(q)).slice(-4).reverse()
      .forEach(p=>out.push({g:'Fee Receipts',t:p.rcpt+' - '+p.name,d:'Rs. '+p.amount+' on '+p.date,h:'fees.html?sid='+encodeURIComponent(p.sid)}));
    return out;
  }
  function showRes(){
    const r = search(gin.value);
    if(!gin.value.trim()){ gres.classList.remove('show'); return; }
    if(gin.value.trim().length<2){ gres.innerHTML = '<div class="gs-n">Type at least 2 characters</div>'; gres.classList.add('show'); return; }
    let last = '', h = '';
    r.forEach(x=>{ if(x.g!==last){ h += '<h6>'+esc(x.g)+'</h6>'; last = x.g; } h += '<a href="'+esc(x.h)+'"><b>'+esc(x.t)+'</b><small>'+esc(x.d)+'</small></a>'; });
    gres.innerHTML = h || '<div class="gs-n">No results found</div>'; gres.classList.add('show');
  }
  gin.addEventListener('input', showRes); gin.addEventListener('focus', showRes);
  gin.addEventListener('keydown', e=>{ if(e.key==='Enter'){ const a = gres.querySelector('a'); if(a) location.href = a.getAttribute('href'); } });
  document.addEventListener('click', e=>{ if(!gs.contains(e.target)) gres.classList.remove('show'); });
  document.addEventListener('keydown', e=>{
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); gin.focus(); gin.select(); }
    if(e.key==='Escape'){ gres.classList.remove('show'); $('acOv').classList.remove('show'); }
  });

  // ================= EXCEL =================
  const CT = (function(){ const t = []; for(let n=0;n<256;n++){ let c = n; for(let k=0;k<8;k++) c = c&1 ? 0xEDB88320^(c>>>1) : c>>>1; t[n] = c>>>0; } return t; })();
  function crc32(b){ let c = 0xFFFFFFFF; for(let i=0;i<b.length;i++) c = CT[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
  function zip(files){
    const enc = new TextEncoder(), parts = [], cd = []; let off = 0;
    const u16 = v => [v&255,(v>>>8)&255], u32 = v => [v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
    files.forEach(f=>{
      const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
      const lh = new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(sz),...u32(sz),...u16(nm.length),...u16(0)]);
      parts.push(lh, nm, f.data);
      cd.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(sz),...u32(sz),...u16(nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]), nm);
      off += lh.length + nm.length + sz;
    });
    let cds = 0; cd.forEach(p=>cds += p.length);
    const end = new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(cds),...u32(off),...u16(0)]);
    return new Blob(parts.concat(cd, [end]), {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  const xe = v => String(v==null?'':v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function colL(n){ let s = ''; n++; while(n>0){ const m = (n-1)%26; s = String.fromCharCode(65+m)+s; n = Math.floor((n-1)/26); } return s; }
  function cell(v, r, c, hd){
    const ref = colL(c)+r, st = hd ? ' s="1"' : '';
    if(typeof v==='number' && isFinite(v)) return '<c r="'+ref+'"'+st+'><v>'+v+'</v></c>';
    return '<c r="'+ref+'" t="inlineStr"'+st+'><is><t xml:space="preserve">'+xe(v)+'</t></is></c>';
  }
  function sheetXml(head, data){
    const w = head.map((h,i)=>{ let m = String(h).length; data.forEach(r=>{ const l = String(r[i]==null?'':r[i]).length; if(l>m) m = l; }); return Math.min(45, Math.max(10, m+2)); });
    let x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+
      w.map((v,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+v+'" customWidth="1"/>').join('')+'</cols><sheetData>';
    x += '<row r="1">'+head.map((h,i)=>cell(h,1,i,true)).join('')+'</row>';
    data.forEach((row,ri)=>{ x += '<row r="'+(ri+2)+'">'+row.map((v,i)=>cell(v==null?'':v, ri+2, i, false)).join('')+'</row>'; });
    return x+'</sheetData></worksheet>';
  }
  function collect(){
    const S = arr(rd('vpmStudents',[])), T = arr(rd('vpmTeachers',[])), P = arr(rd('vpmFees',[])), AL = arr(rd('vpmAlumni',[]));
    const names = {}; S.concat(AL).forEach(s=>names[s.id] = s.name);
    const fs = Object.assign({}, DEF, obj(rd('vpmFeeStructure',{})));
    const out = [];
    out.push(['Students',['Admission No','Student Name','Father Name','Class','Section','Roll Number','Gender','Phone','Fee Carry Forward'],
      S.map(s=>[s.id,s.name,s.father,s.cls,s.sec,s.roll,s.gender,s.phone,+s.carry||0])]);
    out.push(['Teachers',['Employee ID','Teacher Name','Subject','Qualification','Gender','Phone','Monthly Salary','Joining Date'],
      T.map(t=>[t.id,t.name,t.subject,t.qual,t.gender,t.phone,+t.salary||0,t.joined])]);
    const A = obj(rd('vpmAttendance',{})), att = [], SM = {P:'Present',A:'Absent',L:'Late'};
    Object.keys(A).sort().forEach(k=>{ const q = k.split('|'); Object.keys(obj(A[k])).forEach(id=>att.push([q[0],q[1],q[2],id,names[id]||'(removed)',SM[A[k][id]]||A[k][id]])); });
    out.push(['Attendance',['Date','Class','Section','Admission No','Student Name','Status'],att]);
    out.push(['Fee Payments',['Receipt','Date','Admission No','Student Name','Class','Section','Mode','Amount','Remarks'],
      P.map(p=>[p.rcpt,p.date,p.sid,p.name,p.cls,p.sec,p.mode,+p.amount||0,p.remarks||''])]);
    out.push(['Fee Structure',['Class','Monthly Fee','Annual Fee'], Object.keys(fs).map(c=>[c,+fs[c]||0,(+fs[c]||0)*12])]);
    const R = obj(rd('vpmResults',{})), res = [];
    Object.keys(R).sort().forEach(k=>{ const q = k.split('|'), sh = R[k]; if(!sh||!sh.marks) return;
      Object.keys(sh.marks).forEach(id=>Object.keys(obj(sh.marks[id])).forEach(j=>res.push([q[0],q[1],q[2],id,names[id]||'(removed)',j,+sh.max||0,+sh.marks[id][j]]))); });
    out.push(['Results',['Exam','Class','Section','Admission No','Student Name','Subject','Max Marks','Marks Obtained'],res]);
    out.push(['Transfer Certificates',['TC No','Issue Date','Admission No','Name','Mother Name','Father Name','Gender','Date of Birth','Nationality','Category','Admission Date','Last Class','Promotion','Promoted To','Fees Paid Up To','Leaving Date','Reason','Conduct','Remarks'],
      arr(rd('vpmTC',[])).map(t=>[t.no,t.issued,t.sid,t.name,t.mother,t.father,t.gender,t.dob,t.nat,t.cat,t.adm,t.lcls,t.pq,t.to,t.fee,t.leave,t.reason,t.conduct,t.remarks||''])]);
    out.push(['Alumni',['Admission No','Student Name','Father Name','Last Class','Section','Left On'], AL.map(s=>[s.id,s.name,s.father,s.lastClass||s.cls,s.sec,s.left||''])]);
    out.push(['Notices',['Title','Description','Tag'], arr(rd('vpmNotices',[])).map(n=>[n.t,n.d,n.tag])]);
    out.push(['Events',['Event','Date'], arr(rd('vpmEvents',[])).map(e=>[e.t,e.date])]);
    out.push(['Users',['Username','Name','Role','Class','Section'], arr(rd('vpmUsers',[])).map(u=>[u.username,u.name,u.role,u.cls||'',u.sec||''])]);
    const SC = window.SCHOOL || {};
    out.push(['School Profile',['Setting','Value'],[['School Name',SC.name||''],['Short Name',SC.short||''],['Address',SC.address||''],['Session',SC.session||''],['Exported On',ymd()]]]);
    return out;
  }
  function buildBlob(){
    const enc = new TextEncoder(), sheets = collect(), files = [], add = (n,s)=>files.push({name:n, data:enc.encode(s)});
    const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    add('[Content_Types].xml', H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+
      sheets.map((s,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>');
    add('_rels/.rels', H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    add('xl/workbook.xml', H+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+
      sheets.map((s,i)=>'<sheet name="'+xe(s[0])+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>');
    add('xl/_rels/workbook.xml.rels', H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
      sheets.map((s,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+
      '<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    add('xl/styles.xml', H+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>');
    sheets.forEach((s,i)=>add('xl/worksheets/sheet'+(i+1)+'.xml', sheetXml(s[1], s[2])));
    return zip(files);
  }
  async function saveExcel(){
    const name = 'VPM_SchoolData_'+ymd()+'.xlsx'; let handle = null;
    if(window.showSaveFilePicker){
      try{ handle = await window.showSaveFilePicker({ suggestedName:name, types:[{ description:'Excel Workbook', accept:{'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx']} }] }); }
      catch(e){ if(e && e.name==='AbortError') return; handle = null; }
    }
    let blob; try{ blob = buildBlob(); }catch(e){ toast('Could not create the Excel file', true); return; }
    if(handle){
      try{ const w = await handle.createWritable(); await w.write(blob); await w.close(); toast('Saved "'+handle.name+'" at the location you chose'); }
      catch(e){ toast('Could not write to that location. Please choose another folder.', true); }
      return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    toast('Excel file downloaded. Copy it from the Downloads folder to your pendrive.');
  }
  if(isAdmin){
    const b = document.createElement('button'); b.className = 'btn-g mini'; b.id = 'xlBtn'; b.title = 'Save all school data as an Excel file';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>Save to Excel';
    top.insertBefore(b, top.querySelector('.clk') || null);
    b.onclick = saveExcel;
  }

  // ================= MY ACCOUNT =================
  const ac = document.createElement('div');
  ac.innerHTML = '<div class="ov" id="acOv"><div class="md sm" style="text-align:left"><h2>My Account</h2><p class="sub" id="acInfo"></p><div class="fg">'+
    '<div class="fl full" id="fl_c1"><label>Current Password</label><input type="password" id="ac_c" autocomplete="off"><em>Current password is incorrect</em></div>'+
    '<div class="fl full" id="fl_n1"><label>New Password</label><input type="password" id="ac_n" autocomplete="off"><em>Use at least 6 characters</em></div>'+
    '<div class="fl full" id="fl_r1"><label>Confirm New Password</label><input type="password" id="ac_r" autocomplete="off"><em>Passwords do not match</em></div></div>'+
    '<div class="mf"><button class="btn-g" id="acClose">Close</button><button class="btn-p" id="acSave">Update Password</button></div></div></div>';
  document.body.appendChild(ac.firstChild);
  $('acInfo').textContent = fname+' ('+role+') - username: '+uname;
  if(chip) chip.onclick = () => { ['ac_c','ac_n','ac_r'].forEach(i=>$(i).value=''); ['c1','n1','r1'].forEach(k=>$('fl_'+k).classList.remove('bad')); $('acOv').classList.add('show'); };
  $('acClose').onclick = () => $('acOv').classList.remove('show');
  $('acOv').onclick = e => { if(e.target.id==='acOv') $('acOv').classList.remove('show'); };
  $('acSave').onclick = async () => {
    const c = $('ac_c').value, n = $('ac_n').value, r = $('ac_r').value;
    const users = arr(rd('vpmUsers',[])), u = users.find(x=>x.username===uname);
    if(!u){ toast('Account not found', true); return; }
    let okc = false;
    try{ okc = (await window.vpmHash(uname, c)) === u.hash; }catch(e){ toast('This browser cannot run secure login. Use Chrome or Edge.', true); return; }
    const bad = { c1:!okc, n1:n.length<6, r1:n!==r };
    Object.keys(bad).forEach(k=>$('fl_'+k).classList.toggle('bad', bad[k]));
    if(bad.c1 || bad.n1 || bad.r1) return;
    u.hash = await window.vpmHash(uname, n);
    try{ localStorage.setItem('vpmUsers', JSON.stringify(users)); }catch(e){ toast('Could not save data', true); return; }
    $('acOv').classList.remove('show'); toast('Password updated. Use the new password at your next login.');
  };
})();
