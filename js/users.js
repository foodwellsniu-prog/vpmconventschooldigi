(function(){
  window.Modules = window.Modules || {};
  const UK = 'vpmUsers', ROLES = ['Admin','Teacher','Accountant'];
  const CLASSES = ['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12'], SECTIONS = ['A','B','C','D'];
  const COLORS = ['#1e88e5','#7c4dff','#e91e63','#f59e0b','#16a34a'];
  const ACCESS = { Admin:'Full access', Teacher:'Own class: students, attendance, results, reports', Accountant:'Students (view), fees, reports' };
  const ICON = {
    plus:'<path d="M12 5v14M5 12h14"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>'
  };
  const svg = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICON[n]+'</svg>';
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clsLabel = c => isNaN(c) ? c : 'Class '+c;
  const initials = n => n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const colorOf = n => COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
  function read(k, d){ try{ const s = JSON.parse(localStorage.getItem(k)); return s==null?d:s; }catch(e){ return d; } }
  function write(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }

  Modules.users = function(root){
    if(sessionStorage.getItem('vpmRole')!=='Admin'){
      root.innerHTML = '<div class="soon"><div class="ring"></div><h2>ACCESS RESTRICTED</h2><p>Only the Admin can manage users.</p></div>'; return;
    }
    let list = read(UK, []); if(!Array.isArray(list)) list = [];
    const me = sessionStorage.getItem('vpmUser');
    let editU = null, delU = null;
    const $ = id => document.getElementById(id);

    root.innerHTML =
      '<div class="pg-head"><div><h1>Users</h1><p>Create separate logins for teachers and office staff</p></div>'+
      '<div class="acts"><button class="btn-p" id="uAdd">'+svg('plus')+'Add User</button></div></div>'+
      '<div class="panel" style="padding:12px"><div class="tbl-wrap"><table class="tbl" style="min-width:640px"><thead><tr>'+
      '<th class="nosort">User</th><th class="nosort">Role</th><th class="nosort">Access</th><th class="nosort">Actions</th></tr></thead><tbody id="uBody"></tbody></table></div></div>'+
      '<div class="ov" id="fOv"><div class="md"><h2 id="fTitle">Add User</h2><p class="sub" id="fSub">Create a login account</p><div class="fg">'+
        '<div class="fl full" id="fl_nm"><label>Full Name</label><input id="u_nm" maxlength="50"><em>Please enter the full name</em></div>'+
        '<div class="fl" id="fl_un"><label>Username</label><input id="u_un" maxlength="20" autocomplete="off"><em></em></div>'+
        '<div class="fl"><label>Role</label><select id="u_role">'+ROLES.map(r=>'<option>'+r+'</option>').join('')+'</select></div>'+
        '<div class="fl" id="fl_cl"><label>Class (Teacher)</label><select id="u_cls">'+CLASSES.map(c=>'<option value="'+c+'">'+clsLabel(c)+'</option>').join('')+'</select></div>'+
        '<div class="fl" id="fl_sc"><label>Section (Teacher)</label><select id="u_sec">'+SECTIONS.map(c=>'<option>'+c+'</option>').join('')+'</select></div>'+
        '<div class="fl full" id="fl_pw"><label id="u_pwl">Password</label><input type="password" id="u_pw" autocomplete="new-password"><em>Use at least 6 characters</em></div>'+
      '</div><div class="mf"><button class="btn-g" id="fCancel">Cancel</button><button class="btn-p" id="fSave">Save User</button></div></div></div>'+
      '<div class="ov" id="dOv"><div class="md sm"><div class="warn">'+svg('alert')+'</div><h2>Delete User</h2><p id="dTxt"></p><p>This action cannot be undone.</p>'+
      '<div class="mf"><button class="btn-g" id="dCancel">Cancel</button><button class="btn-d" id="dOk">Delete</button></div></div></div>'+
      '<div class="toast" id="toast"></div>';

    function toast(msg, bad){
      const t = $('toast'); t.textContent = msg; t.className = 'toast show'+(bad?' err':'');
      clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 3000);
    }
    function draw(){
      $('uBody').innerHTML = list.length ? list.map((u,i)=>
        '<tr style="animation-delay:'+Math.min(i,10)*.03+'s"><td><div class="who"><span class="av" style="background:'+colorOf(u.name)+'">'+esc(initials(u.name))+'</span><div><b>'+esc(u.name)+(u.username===me?' (you)':'')+'</b><small>'+esc(u.username)+'</small></div></div></td>'+
        '<td><span class="badge" style="--c:'+(u.role==='Admin'?'#16a34a':u.role==='Teacher'?'#1e88e5':'#f59e0b')+'">'+esc(u.role)+'</span></td>'+
        '<td>'+(u.role==='Teacher' ? esc(clsLabel(u.cls)+' - '+u.sec)+' only' : esc(ACCESS[u.role]||''))+'</td>'+
        '<td><div class="rb"><button class="ib e" data-e="'+esc(u.username)+'" title="Edit">'+svg('edit')+'</button>'+
        (u.username===me ? '' : '<button class="ib x" data-d="'+esc(u.username)+'" title="Delete">'+svg('trash')+'</button>')+'</div></td></tr>').join('')
        : '<tr><td colspan="4"><div class="empty">No users found.</div></td></tr>';
      document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>openForm(b.dataset.e));
      document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{
        delU = b.dataset.d; const u = list.find(x=>x.username===delU);
        $('dTxt').textContent = 'Are you sure you want to delete '+u.name+' ('+u.username+')?'; $('dOv').classList.add('show');
      });
    }
    function togg(){ const t = $('u_role').value==='Teacher'; $('fl_cl').style.display = t?'':'none'; $('fl_sc').style.display = t?'':'none'; }
    function openForm(un){
      editU = un || null; const u = un ? list.find(x=>x.username===un) : null;
      $('fTitle').textContent = u ? 'Edit User' : 'Add User';
      $('fSub').textContent = u ? 'Username: '+u.username : 'Create a login account';
      $('u_nm').value = u ? u.name : ''; $('u_un').value = u ? u.username : ''; $('u_un').disabled = !!u;
      $('u_role').value = u ? u.role : 'Teacher'; $('u_role').disabled = !!u && u.username===me;
      $('u_cls').value = (u && u.cls) ? u.cls : '1'; $('u_sec').value = (u && u.sec) ? u.sec : 'A';
      $('u_pw').value = ''; $('u_pwl').textContent = u ? 'New Password (leave blank to keep the current one)' : 'Password';
      ['nm','un','pw'].forEach(k=>$('fl_'+k).classList.remove('bad'));
      togg(); $('fOv').classList.add('show'); setTimeout(()=>$('u_nm').focus(),200);
    }
    function closeForm(){ $('fOv').classList.remove('show'); }
    async function saveUser(){
      const nm = $('u_nm').value.trim(), un = editU || $('u_un').value.trim().toLowerCase(), role = $('u_role').value, pw = $('u_pw').value;
      const cls = role==='Teacher' ? $('u_cls').value : '', sec = role==='Teacher' ? $('u_sec').value : '';
      const taken = !editU && list.some(x=>x.username===un);
      const bad = { nm:nm.length<2, un:!editU && (!/^[a-z0-9._]{3,20}$/.test(un) || taken), pw: editU ? (pw!=='' && pw.length<6) : pw.length<6 };
      $('fl_un').querySelector('em').textContent = taken ? 'This username is already taken' : '3 to 20 characters: letters, numbers, dot or underscore';
      Object.keys(bad).forEach(k=>$('fl_'+k).classList.toggle('bad', bad[k]));
      if(bad.nm || bad.un || bad.pw) return;
      let hash = null;
      if(pw){ try{ hash = await window.vpmHash(un, pw); }catch(e){ toast('This browser cannot run secure login. Use Chrome or Edge.', true); return; } }
      if(editU){
        const u = list.find(x=>x.username===editU);
        if(u.role==='Admin' && role!=='Admin' && list.filter(x=>x.role==='Admin').length<2){ toast('At least one Admin is required', true); return; }
        u.name = nm; u.role = role; u.cls = cls; u.sec = sec; if(hash) u.hash = hash;
      } else list.push({ username:un, name:nm, role:role, hash:hash, cls:cls, sec:sec });
      if(!write(UK, list)){ toast('Could not save data', true); return; }
      closeForm(); draw(); toast('User saved successfully');
    }

    $('uAdd').onclick = () => openForm();
    $('u_role').onchange = togg;
    $('fCancel').onclick = closeForm; $('fSave').onclick = saveUser;
    $('dCancel').onclick = () => $('dOv').classList.remove('show');
    $('dOk').onclick = () => {
      const u = list.find(x=>x.username===delU);
      if(u && u.role==='Admin' && list.filter(x=>x.role==='Admin').length<2){ toast('At least one Admin is required', true); $('dOv').classList.remove('show'); return; }
      list = list.filter(x=>x.username!==delU); write(UK, list); $('dOv').classList.remove('show'); draw(); toast('User deleted');
    };
    $('fOv').onclick = e => { if(e.target.id==='fOv') closeForm(); };
    $('dOv').onclick = e => { if(e.target.id==='dOv') $('dOv').classList.remove('show'); };
    draw();
  };
})();
