/* THE RUN phase filters */
(function(){
  var btns=document.querySelectorAll('.run-filter');
  var rows=document.querySelectorAll('.run-row');
  if(!btns.length||!rows.length) return;
  btns.forEach(function(btn){
    btn.addEventListener('click',function(){
      var f=btn.getAttribute('data-filter');
      btns.forEach(function(b){ b.classList.toggle('on',b===btn);
        b.setAttribute('aria-pressed',b===btn?'true':'false'); });
      rows.forEach(function(row){
        var show=f==='all'||(' '+row.getAttribute('data-cat')+' ').indexOf(' '+f+' ')!==-1;
        row.classList.toggle('hide',!show);
        if(show){ row.classList.remove('pop'); void row.offsetWidth; row.classList.add('pop'); }
      });
      setTimeout(function(){ window.dispatchEvent(new Event('resize')); },60);
    });
  });
})();
