/* NakGas dealer form (pengedar.html). 31 Dec 2026, Brand Method.
   Sends the "Join as a dealer" form to the NakGas API, which keeps it for review in the NakGas admin portal.
   Nobody joins the dealer list until NakGas approves the application there.
   When NakGas asks for a correction, the dealer gets a link to this page ending in #update=<code>. The page then
   shows what was asked, fills in the earlier answers, and sends the correction instead of a new application.
   The code stays after "#", so it is never sent to this website's server; it goes to the API in the request body.
   Once the API has saved it, a short notice goes by email through FormSubmit to the address in data-notify, so the
   team knows to look in the portal. The notice names the business and its town only; the other details and the
   licence file stay in the portal. A notice that fails does not matter to the applicant: the application is saved.
   FormSubmit asks the receiving address to confirm once, by a link in its first email.
   On a local preview (html.live not set) the form is only checked and nothing is sent, like the other forms. */
(function(){
  var D=document,R=D.documentElement,W=window;
  var f=D.getElementById('borang');
  if(!f||!f.hasAttribute('data-api'))return;
  var API=(f.getAttribute('action')||'').replace(/\/public\/v1\/dealer-applications$/,'');
  var MAX=8*1024*1024, TYPES=/^(application\/pdf|image\/jpeg|image\/png|image\/webp)$/, EXT=/\.(pdf|jpe?g|png|webp)$/i;
  function $(s,c){return (c||D).querySelector(s);}
  function $$(s,c){return [].slice.call((c||D).querySelectorAll(s));}
  function live(){return R.classList.contains('live');}
  var token=(location.hash.match(/[#&]update=([A-Za-z0-9_-]{20,100})/)||[])[1]||null;
  var keepFile=false;

  function wrap(el){return el.closest('.field')||el.closest('.check');}
  function bad(el,on){var w=wrap(el);if(w)w.classList.toggle('bad',on);}
  /* A message from the server for one field. It replaces the field's own line until the field is changed. */
  function serverSays(el,message){
    var w=wrap(el);if(!w)return;
    var err=$('.err',w);
    if(err){if(!err.hasAttribute('data-own'))err.setAttribute('data-own',err.innerHTML);err.textContent=message;}
    w.classList.add('bad');
  }
  function restore(el){var w=wrap(el);if(!w)return;var err=$('.err',w);if(err&&err.hasAttribute('data-own')){err.innerHTML=err.getAttribute('data-own');err.removeAttribute('data-own');}}
  function hideFails(){$$('.ffail',f).forEach(function(p){if(!p.hasAttribute('data-link-fail'))p.hidden=true;});}

  $$('.file input',f).forEach(function(inp){inp.addEventListener('change',function(){var s=$('span[data-file]',inp.closest('.file'));if(s&&inp.files&&inp.files[0])s.textContent=inp.files[0].name;});});
  f.addEventListener('input',function(e){bad(e.target,false);restore(e.target);});
  f.addEventListener('change',function(e){bad(e.target,false);restore(e.target);});

  function today(){var d=new Date(Date.now()+8*3600*1000);return d.toISOString().slice(0,10);} /* Malaysia */
  function check(){
    var first=null;
    $$('[data-req]',f).forEach(function(el){
      if(!el.getClientRects().length&&el.type!=='checkbox'&&el.type!=='file')return;
      var ok;
      if(el.type==='checkbox')ok=el.checked;
      else if(el.type==='file'){
        var file=el.files&&el.files[0];
        ok=file?(file.size>0&&file.size<=MAX&&(TYPES.test(file.type)||EXT.test(file.name))):keepFile;
      }
      else ok=!!String(el.value||'').trim();
      if(ok&&el.type==='tel')ok=/^(\+?6?0)1\d[\s-]?\d{3,4}[\s-]?\d{4}$/.test(String(el.value).replace(/\s+/g,' ').trim());
      if(ok&&el.name==='licenceExpiry')ok=el.value>=today();
      if(ok&&el.name==='ssmNumber'){var s=el.value.replace(/\s/g,'').toUpperCase();ok=/^\d{12}$/.test(s)||/^[A-Z]{0,2}\d{6,8}-[A-Z]$/.test(s);}
      bad(el,!ok);if(!ok&&!first)first=el;
    });
    return first;
  }

  /* The email to the team. Sent after the save and never waited for. */
  var NOTIFY=f.getAttribute('data-notify');
  function notify(updated,reference){
    if(!NOTIFY)return;
    var v=function(n){var el=f.elements[n];return el&&el.value?String(el.value).replace(/\s+/g,' ').trim().slice(0,120):'';};
    var name=v('businessName'),town=v('area');
    var body=updated?{
      _subject:'Dealer application updated: '+name+', '+town,
      'Update':name+' ('+town+') has sent back the correction you asked for. Their updated application is in the admin portal, ready for another look.',
      'Review the update':'https://admin.nakgas.com/suppliers/',
      'Next step':'Check what changed, then approve, ask for another correction or reject.'
    }:{
      _subject:'New dealer wants to join NakGas: '+name+', '+town,
      'New dealer':name+' ('+town+') has just applied to become a NakGas dealer. Their application and KPDN licence copy are in the admin portal, ready for you to review.',
      'Review the application':'https://admin.nakgas.com/suppliers/',
      'Next step':'Open the licence copy, check that it matches the business and has not expired, then approve, ask for a correction or reject. The dealer will not join the list until you approve.'
    };
    body.Reference=reference||'';
    body._template='box';
    body._captcha='false';
    fetch(NOTIFY,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body),keepalive:true}).catch(function(){});
  }

  function done(reference){
    var r=$('[data-ref]',f);
    if(r&&reference){$('[data-ref-value]',r).textContent=reference;r.hidden=false;}
    f.classList.add('sent');
    var d=$('.done',f);if(d){d.setAttribute('tabindex','-1');d.focus();}
    f.scrollIntoView({block:'center'});
  }

  f.addEventListener('submit',function(e){
    e.preventDefault();
    hideFails();
    var first=check();
    if(first){first.focus();return;}
    if(!live()){done(null);return;}
    var btn=$('button[type=submit]',f);if(btn)btn.disabled=true;
    var fd=new FormData(f);
    if(fd.get('consent'))fd.set('consent','true');
    var fileInput=$('input[name=licence]',f);
    if(token){fd.append('token',token);if(!(fileInput.files&&fileInput.files[0]))fd.delete('licence');}
    fetch(API+(token?'/public/v1/dealer-applications/update':'/public/v1/dealer-applications'),{method:'POST',body:fd})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(body){return {ok:r.ok,status:r.status,body:body};});})
      .then(function(res){
        if(res.ok){
          notify(!!token,res.body.reference);
          if(token){token=null;try{history.replaceState(null,'',location.pathname+location.search);}catch(_){}var u=$('[data-update]',f);if(u)u.hidden=true;}
          done(res.body.reference);return;
        }
        if(res.status===404&&token){$('[data-link-fail]',f).hidden=false;return;}
        var fields=res.body.fields||{},firstBad=null;
        Object.keys(fields).forEach(function(name){
          var el=f.elements[name];
          if(el&&el.nodeType===1){serverSays(el,fields[name]);if(!firstBad)firstBad=el;}
        });
        var line=$('[data-api-fail]',f);
        $('[data-api-message]',line).textContent=res.body.message||'The form could not be sent.';
        line.hidden=false;
        (firstBad||line).focus&&(firstBad||line).focus();
      })
      .catch(function(){var n=$('[data-net-fail]',f);if(n){n.hidden=false;n.setAttribute('tabindex','-1');n.focus();}})
      .then(function(){if(btn)btn.disabled=false;});
  });

  $$('[data-again]',f).forEach(function(b){b.addEventListener('click',function(){
    f.reset();f.classList.remove('sent');keepFile=false;
    $$('span[data-file]',f).forEach(function(s){s.textContent=s.getAttribute('data-empty')||'';});
    var r=$('[data-ref]',f);if(r)r.hidden=true;
  });});

  /* A correction link: show what NakGas asked and the earlier answers. */
  if(token&&live()){
    fetch(API+'/public/v1/dealer-applications/update/lookup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:token})})
      .then(function(r){return r.ok?r.json():Promise.reject(r.status);})
      .then(function(a){
        var u=$('[data-update]',f);
        $('[data-update-ref]',u).textContent=a.reference;
        $('[data-update-reason]',u).textContent=a.reason;
        u.hidden=false;
        Object.keys(a.values).forEach(function(name){var el=f.elements[name];if(el&&el.nodeType===1&&el.type!=='file')el.value=a.values[name];});
        keepFile=!!a.hasLicenceFile;
        $('[data-update-file]',u).hidden=!keepFile;
        f.scrollIntoView({block:'start'});
      })
      .catch(function(){token=null;$('[data-link-fail]',f).hidden=false;});
  }
})();
