/* skip works even before the main script loads (entry-pending state) */
document.getElementById('skipEntry').addEventListener('click',function(){
  if(Date.now()-(window.__entryPendingSince||0)<700) return; /* opening tap leak */
  if(document.body.classList.contains('entrying')) return; /* main handler finishes it */
  window.__entrySkipped=true;
  document.documentElement.classList.remove('entry-pending');
  var e=document.getElementById('entry'); if(e) e.style.display='none';
  this.style.display='none';
});
