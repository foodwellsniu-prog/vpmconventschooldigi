(function(){
  const RE = /V\.P\.M\.|VPM/g;
  const SKIP = {SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1,NOSCRIPT:1,TITLE:1};
  function wrap(){
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode:function(n){
      const p = n.parentNode;
      if(!p || SKIP[p.nodeName] || (p.classList && p.classList.contains('vpm'))) return NodeFilter.FILTER_SKIP;
      RE.lastIndex = 0;
      return RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }});
    const list = []; while(w.nextNode()) list.push(w.currentNode);
    list.forEach(function(n){
      const t = n.nodeValue, frag = document.createDocumentFragment(); let last = 0, m; RE.lastIndex = 0;
      while((m = RE.exec(t))){
        if(m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
        const s = document.createElement('span'); s.className = 'vpm'; s.textContent = m[0]; frag.appendChild(s);
        last = m.index + m[0].length;
      }
      if(last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
  }
  wrap();
  new MutationObserver(wrap).observe(document.body, {childList:true, subtree:true, characterData:true});
})();
