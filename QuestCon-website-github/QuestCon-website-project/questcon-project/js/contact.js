/* ============================================================
   CONTACT FORM — Google Apps Script backend (like ByteMe)
   Paste Apps Script Web app URL here (between the quotes):
   ============================================================ */
const CONTACT_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwcJtUX07ijVRTNiIpviCLflQHEjHiyhc5RZgHyr421Rp02Jw8Bs58ppmRNeKY2lYTk3Q/exec';

/* CONTACT: copy buttons + inquiry form.
   If CONTACT_ENDPOINT is set, the form POSTs straight to the
   chapter-owned Apps Script (messages land in its Sheet/email).
   While it is empty, the form falls back to opening the
   visitor's email app (mailto) so it still works. */
(function(){
  function markCopied(btn){
    var label=btn.querySelector('span');
    btn.classList.add('copied');
    if(label) label.textContent='Copied';
    setTimeout(function(){
      btn.classList.remove('copied');
      if(label) label.textContent='Copy';
    },1800);
  }
  function fallbackCopy(text,btn){
    var ta=document.createElement('textarea');
    ta.value=text;
    ta.setAttribute('readonly','');
    ta.style.position='fixed';
    ta.style.opacity='0';
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand('copy'); markCopied(btn); }catch(e){}
    document.body.removeChild(ta);
  }
  document.querySelectorAll('.copy-btn[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var text=btn.getAttribute('data-copy');
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(function(){ markCopied(btn); },
          function(){ fallbackCopy(text,btn); });
      }else{
        fallbackCopy(text,btn);
      }
    });
  });

  var form=document.getElementById('contactForm');
  if(!form) return;
  var statusEl=document.getElementById('cfStatus');
  var noteEl=document.getElementById('cfNote');
  var sendBtn=form.querySelector('.msg-send');
  var sendLabel=sendBtn?sendBtn.textContent:'Send Message →';
  /* Once the Apps Script URL is pasted in, the note no longer
     says the email app opens — sending becomes direct. */
  if(CONTACT_ENDPOINT&&noteEl){
    noteEl.innerHTML='Sends directly to the coordinators — no email app needed.';
  }
  function showStatus(kind,html){
    if(!statusEl) return;
    statusEl.className='msg-status show '+kind;
    statusEl.innerHTML=html;
  }
  function hideStatus(){
    if(!statusEl) return;
    statusEl.className='msg-status';
    statusEl.innerHTML='';
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var name=document.getElementById('cfName');
    var email=document.getElementById('cfEmail');
    var category=document.getElementById('cfCategory');
    var message=document.getElementById('cfMessage');
    var fields=[name,email,message];
    fields.forEach(function(f){
      f.setCustomValidity(f.value.trim()?'':'Please fill in this field.');
      f.addEventListener('input',function(){ f.setCustomValidity(''); },{once:true});
    });
    for(var i=0;i<fields.length;i++){
      if(!fields[i].value.trim()){
        fields[i].focus();
        fields[i].reportValidity();
        return;
      }
    }
    if(!email.checkValidity()){
      email.focus();
      email.reportValidity();
      return;
    }
    hideStatus();
    if(CONTACT_ENDPOINT){
      /* Direct send via the chapter's Google Apps Script.
         text/plain + no-cors avoids a CORS preflight that
         Apps Script web apps cannot answer. */
      if(sendBtn){ sendBtn.disabled=true; sendBtn.textContent='SENDING...'; }
      fetch(CONTACT_ENDPOINT,{
        method:'POST',
        mode:'no-cors',
        headers:{'Content-Type':'text/plain'},
        body:JSON.stringify({
          name:name.value.trim(),
          email:email.value.trim(),
          category:category.value,
          message:message.value.trim()
        })
      }).then(function(){
        form.reset();
        showStatus('ok','Message sent. Coordinators will reply by email.');
      }).catch(function(){
        showStatus('err','Could not send. Please email the coordinators directly at '+
          '<a href="mailto:suyog.jadhav24@pccoepune.org">suyog.jadhav24@pccoepune.org</a>.');
      }).then(function(){
        if(sendBtn){ sendBtn.disabled=false; sendBtn.textContent=sendLabel; }
      });
      return;
    }
    /* Fallback while CONTACT_ENDPOINT is empty: mailto. */
    var subject='[QuestCon \'27] '+category.value+' — '+name.value.trim();
    var body='Name: '+name.value.trim()+'\n'+
             'Email: '+email.value.trim()+'\n'+
             'Category: '+category.value+'\n\n'+
             message.value.trim();
    var mail=document.createElement('a');
    mail.href='mailto:suyog.jadhav24@pccoepune.org'+
      '?subject='+encodeURIComponent(subject)+
      '&body='+encodeURIComponent(body);
    document.body.appendChild(mail);
    mail.click();
    document.body.removeChild(mail);
  });
})();
