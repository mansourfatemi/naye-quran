/* «نمونه‌های اجرا شده» — قطعات آموزشی استاد هاشمی در صفحه‌های آموزش تعاملی مقامات.
   داده: hashemi_clips_data.js (تولیدشده توسط fix_and_build.py از hashemi_maqam_clips.json).
   ظاهر: همان بخش «قطعات دیگر» برنامهٔ اصلی (mqd-sec / mqd-fi) — قاب تذهیب، شمسه، دکمهٔ پخش کرم/طلایی؛ حالت شب از localStorage(nq_darkMode).
   ▶ = پیش‌شنود همین‌جا | لمس ردیف = باز شدن همان فراز در پخش‌کنندهٔ اصلی برای تمرین (#hclip=مقام:شماره). */
(function(){
  var PAGE2MAQAM={ 'bayati':'بیات','rast':'رست','saba':'صبا','nahawand':'نهاوند','segah':'سه گاه','index':'حجاز','ajam':'عجم','kurd':'کرد' };
  /* برنامهٔ اصلی: ../index.html (PWA و پوشهٔ Android). در پوشهٔ منبع MultiQari فایل index.html وجود ندارد → نسخهٔ Android کنار آن. */
  var APP_URL=(/\/MadreseTelavat_MultiQari\/_maqam_piano_demo\//i.test(location.pathname)&&!/MadreseTelavat_Android/i.test(location.pathname))?'../MadreseTelavat_Android/index.html':'../index.html';
  function pageKey(){ var p=(location.pathname||'').split('/').pop()||'index.html'; return p.replace(/\.html?$/i,'').toLowerCase(); }
  function toFaNum(n){ return String(n).replace(/[0-9]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d];}); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function isDark(){ try{ var v=localStorage.getItem('nq_darkMode'); if(v!==null) return v==='1'; }catch(e){} return !!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches); }
  function injectCSS(){
    if(document.getElementById('hcStyle')) return;
    var st=document.createElement('style'); st.id='hcStyle';
    st.textContent=
      /* کارت تاشو (قاب تذهیب از .card صفحه) */
      '.hc-card{padding:0;overflow:hidden;text-align:right}'+
      '.hc-head{display:flex;align-items:center;gap:12px;padding:14px 16px;cursor:pointer;user-select:none}'+
      '.hc-ico{flex:none;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#81c784,#388e3c 45%,#1b5e20 100%);display:flex;align-items:center;justify-content:center;font-size:1.3em;box-shadow:0 2px 6px rgba(0,0,0,.3)}'+
      '.hc-ttl{flex:1;min-width:0}.hc-ttl .t{font-weight:bold;font-size:1em;color:#1a1a2e}.hc-ttl .s{font-size:.78em;color:#8a6a1f;margin-top:3px}'+
      '.hc-chev{flex:none;font-size:1.5em;color:#c9962b;transition:transform .25s}.hc-card.open .hc-chev{transform:rotate(-90deg)}'+
      '.hc-body{display:none;padding:4px 10px 10px}.hc-card.open .hc-body{display:block}'+
      /* بخش = .mqd-sec برنامه */
      '.hc-sec{border:1px solid transparent;border-image:url("../tazhib/cardframe.png") 300 / 30px / 0 stretch;background:#fffdf7;margin:6px 4px;padding:14px 20px 16px}'+
      '.hc-sec-title{padding:10px 8px;border-bottom:1px solid #c9962b;font-weight:bold;font-size:.85em;color:#1b5e20;text-align:right;margin:0 2px 4px}'+
      /* ردیف = .mqd-fi برنامه */
      '.hc-fi{display:flex;align-items:center;gap:12px;padding:12px 14px;margin:10px 0;border:1px solid #e3d5ad;border-radius:14px;background:#fdf9ec;cursor:pointer}'+
      '.hc-fi:active{background:#fbf3dc}.hc-fi.playing{background:#fbf3dc}'+
      '.hc-tag{display:inline-block;background:#e8f5e9;color:#1b5e20;border-radius:20px;padding:2px 10px;font-size:.78em;font-weight:bold;margin-bottom:6px}.hc-tag b{color:#c62828}'+
      '.hc-sh{position:relative;width:50px;height:50px;flex:none}.hc-sh img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}'+
      '.hc-num{position:absolute;left:27.2%;top:27.2%;width:45.6%;height:45.6%;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.72em;font-weight:bold;color:#fff;background:radial-gradient(circle at 38% 32%,#81c784,#388e3c 45%,#1b5e20 100%);box-shadow:0 1px 4px rgba(0,0,0,.3)}'+
      '.hc-txt{flex:1;min-width:0;text-align:right}'+
      '.hc-ayah{font-family:"Amiri","Scheherazade","Scheherazade New","Noto Naskh Arabic","Traditional Arabic",serif;font-size:1.15em;color:#1b5e20;line-height:2;direction:rtl;word-break:break-word}'+
      '.hc-meta{font-size:.78em;color:#8a6a1f;margin-top:2px;line-height:1.6}'+
      '.hc-play{flex:none;width:46px;height:46px;border-radius:50%;border:2px solid #1b5e20;background:#fff;color:#1b5e20;font-size:1.1em;cursor:pointer;display:flex;align-items:center;justify-content:center}'+
      '.hc-fi.playing .hc-play{background:#1b5e20;color:#fff}'+
      '.hc-hint{font-size:.7em;color:#8a6a1f;text-align:center;margin:8px 4px 0;opacity:.85}'+
      /* حالت شب — مطابق body.dark-mode برنامه */
      '.hc-card.hc-dark{background:#151520!important}.hc-card.hc-dark .hc-ttl .t{color:#e0b453}.hc-card.hc-dark .hc-ttl .s{color:#c9a84c}'+
      '.hc-card.hc-dark .hc-sec{background:#151520}.hc-card.hc-dark .hc-sec-title{color:#e0b453;border-bottom-color:#5a4a1f}'+
      '.hc-card.hc-dark .hc-fi{background:#1a1a28;border-color:#4a3f1f}.hc-card.hc-dark .hc-fi:active,.hc-card.hc-dark .hc-fi.playing{background:#1f2a24}'+
      '.hc-card.hc-dark .hc-ayah{color:#e8e8e8}.hc-card.hc-dark .hc-meta{color:#c9a84c}'+
      '.hc-card.hc-dark .hc-play{background:#1f2a24;color:#c9a84c;border-color:#5a4a1f}.hc-card.hc-dark .hc-fi.playing .hc-play{background:#c9a84c;color:#151520}.hc-card.hc-dark .hc-hint{color:#c9a84c}'+
      '.hc-card.hc-dark .hc-tag{background:#1f2a24;color:#c9a84c}.hc-card.hc-dark .hc-tag b{color:#ef9a9a}.hc-card.hc-dark .hc-ayah{color:#f0e6c8}';
    document.head.appendChild(st);
  }
  function openInApp(maqam,i){
    try{ if(window._hcAudio){ window._hcAudio.pause(); } }catch(e){}
    try{ sessionStorage.setItem('hc_reopen', maqam); }catch(e){}
    window.location.href=APP_URL+'#hclip='+encodeURIComponent(maqam)+':'+(i+1);
  }
  function build(maqam, clips){
    injectCSS();
    var card=document.createElement('div'); card.className='card hc-card'+(isDark()?' hc-dark':''); card.id='hashemiClipsCard';
    card.innerHTML=
      '<div class="hc-head" id="hcHead"><div class="hc-ico">🎼</div><div class="hc-ttl"><div class="t">نمونه‌های اجرا شده</div><div class="s">'+clips.length+' قطعهٔ آموزشی — استاد سید حمیدالله هاشمی</div></div><div class="hc-chev">‹</div></div>'+
      '<div class="hc-body"><div class="hc-sec"><div class="hc-sec-title">نمونه‌های اجرا شده — '+clips.length+' قطعه (مقام '+esc(maqam)+')</div><div id="hcList"></div></div>'+
      '<div class="hc-hint">▶ پیش‌شنود — با لمس متن هر فراز، در پخش‌کنندهٔ اصلی باز می‌شود (تکرار، تقلید، تمرین و ضبط)</div></div>';
    var ul=card.querySelector('#hcList');
    var audio=new Audio(); window._hcAudio=audio; var cur=-1;
    function setBtn(i,on){ var r=ul.children[i]; if(!r) return; r.classList.toggle('playing',on); r.querySelector('.hc-play').innerHTML=on?'&#9208;':'&#9654;'; }
    function stop(){ audio.pause(); if(cur>=0) setBtn(cur,false); cur=-1; }
    function play(i){
      if(cur===i && !audio.paused){ audio.pause(); setBtn(i,false); return; }
      if(cur>=0) setBtn(cur,false);
      cur=i; audio.src=clips[i].url; audio.play().catch(function(){}); setBtn(i,true);
    }
    audio.onended=function(){ if(cur>=0) setBtn(cur,false); cur=-1; };
    clips.forEach(function(c,i){
      var v=(c.verses&&c.verses[0])||{ar:'',fa:''};
      var meta=[c.name, c.duration].filter(Boolean).map(esc).join(' | ');   /* ترجمهٔ فارسی فقط در پخشکنندهٔ اصلی (لمس فراز) نمایش داده میشود */
      var row=document.createElement('div'); row.className='hc-fi';
      row.innerHTML='<button class="hc-play" title="پیش‌شنود">&#9654;</button>'+
        '<div class="hc-txt"><div class="hc-tag">قطعهٔ '+toFaNum(i+1)+': <b>استاد سید حمیدالله هاشمی</b></div><div class="hc-ayah">'+esc(v.ar)+'</div>'+(meta?'<div class="hc-meta">('+meta+')</div>':'')+'</div>';
      row.querySelector('.hc-play').addEventListener('click',function(e){ e.stopPropagation(); play(i); });
      row.addEventListener('click',function(){ openInApp(maqam,i); });
      ul.appendChild(row);
    });
    card.querySelector('#hcHead').addEventListener('click',function(){ card.classList.toggle('open'); if(!card.classList.contains('open')) stop(); });
    window.addEventListener('pagehide',stop);
    return card;
  }
  window.addEventListener('load',function(){
    try{
      var data=window.HASHEMI_MAQAM_CLIPS||{}; var maqam=PAGE2MAQAM[pageKey()]; if(!maqam) return;
      var clips=data[maqam]||[]; if(!clips.length) return;
      if(document.getElementById('hashemiClipsCard')) return;
      var card=build(maqam,clips);
      var anchor=document.getElementById('comboCard')||null;
      if(!anchor){ var titles=document.querySelectorAll('.legend-title'); for(var i=0;i<titles.length;i++){ if(/ترکیبات آن/.test(titles[i].textContent)){ anchor=titles[i]; break; } } }
      var reopen=false; try{ reopen=sessionStorage.getItem('hc_reopen')===maqam; if(reopen) sessionStorage.removeItem('hc_reopen'); }catch(e){}
      if(reopen){ card.classList.add('open'); setTimeout(function(){ try{ card.scrollIntoView({block:'start',behavior:'smooth'}); }catch(e){} },150); }
      if(anchor){ anchor.parentNode.insertBefore(card,anchor); return; }
      var cards=document.querySelectorAll('.app > .card'), piano=null;
      for(var j=0;j<cards.length;j++){ var h2=cards[j].querySelector(':scope > h2'); if(h2 && /شروع\s*می\u200c?شود|پیانوی تعاملی/.test(h2.textContent)){ piano=cards[j]; break; } }
      if(piano){ piano.insertAdjacentElement('afterend',card); return; }
      (document.querySelector('.app')||document.body).appendChild(card);
    }catch(e){ console.warn('hashemi clips', e); }
  });
})();
