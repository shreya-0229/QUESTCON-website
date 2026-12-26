(function(){
        var btns=document.querySelectorAll('.track-toggle button');
        btns.forEach(function(b){ b.addEventListener('click',function(){
          var t=b.getAttribute('data-track');
          btns.forEach(function(x){ var on=x===b; x.classList.toggle('active',on);
            x.setAttribute('aria-selected',on?'true':'false'); });
          document.getElementById('podium-offline').hidden = t!=='offline';
          document.getElementById('podium-online').hidden = t!=='online';
          document.getElementById('track-sub-offline').hidden = t!=='offline';
          document.getElementById('track-sub-online').hidden = t!=='online';
        }); });
      })();
