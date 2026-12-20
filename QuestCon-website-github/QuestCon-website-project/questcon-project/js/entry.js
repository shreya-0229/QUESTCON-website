/* entry pending: hide hero before first paint so the fly-in starts clean.
   The zoom entry is the showpiece, so it plays on every fresh open: only a
   deep link to a real section (#about, #faq, ...) skips it. Scroll is reset
   so a restored scroll position can't suppress it either. Safety timer
   reveals everything if the main script never runs. */
(function(){try{
  var known={about:1,crew:1,domains:1,event:1,prizes:1,sponsors:1,faq:1};
  if(!known[(location.hash||'').slice(1)]){
    document.documentElement.className+=' entry-pending';
    window.__entryPendingSince=Date.now();
    if('scrollRestoration' in history) history.scrollRestoration='manual';
    window.scrollTo(0,0);
    window.__entrySafety=setTimeout(function(){document.documentElement.classList.remove('entry-pending');},12000);
  }
}catch(e){}})();
