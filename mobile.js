(function(){
  const side = document.getElementById('sidebar');
  if(!side) return;
  function close(){
    side.classList.remove('open');
    document.body.classList.remove('nav-open');
  }
  document.addEventListener('click', function(e){
    const t = e.target;
    if(t.closest && t.closest('#menuBtn')){
      document.body.classList.toggle('nav-open', side.classList.contains('open'));
      return;
    }
    if(!side.classList.contains('open')) return;
    if(t.closest && t.closest('#sidebar a')){ close(); return; }
    if(!side.contains(t)) close();
  });
  window.addEventListener('resize', function(){ if(window.innerWidth > 900) close(); });
})();