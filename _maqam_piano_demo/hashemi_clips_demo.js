/* «نمونههای اجرا شده» — قطعات آموزشی استاد هاشمی در صفحههای آموزش تعاملی مقامات.
   داده: hashemi_clips_data.js (تولیدشده توسط fix_and_build.py از hashemi_maqam_clips.json).
   باکس تاشو (پیشفرض بسته) پیش از عنوان «مقام X و ترکیبات آن»؛ اگر نبود، بعد از کارت پیانو.
   ▶ = پیششنود همینجا | لمس ردیف = باز شدن همان فراز در پخشکنندهٔ اصلی برنامه برای تمرین (#hclip=مقام:شماره). */
(function(){
  var PAGE2MAQAM={ 'bayati':'بیات','rast':'رست','saba':'صبا','nahawand':'نهاوند','segah':'سه گاه','index':'حجاز','ajam':'عجم','kurd':'کرد' };
  var APP_URL='../index.html';
  function pageKey(){ var p=(location.pathname||'').split('/').pop()||'index.html'; return p.replace(/\.html?$/i,'').toLowerCase(); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function injectCSS(){
    if(document.getElementById('hcStyle')) return;
    var st=document.createElement('style'); st.id='hcStyle';
    st.textContent=
      '.hc-card{padding:0;overflow:hidden;text-align:right}'+
      '.hc-head{display:flex;align-items:center;gap:12px;padding:14px 16px;cursor:pointer;user-select:none}'+
      '.hc-ico{flex:none;width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#00695C,#00897B);display:flex;align-items:center;justify-content:center;font-size:1.3em;box-shadow:0 2px 8px rgba(0,0,0,.2)}'+
      '.hc-ttl{flex:1;min-width:0}'+
      '.hc-ttl .t{font-weight:bold;font-size:1em;color:#1a1a2e}'+
      '.hc-ttl .s{font-size:.78em;color:#8a6d1f;margin-top:3px}'+
      '.hc-chev{flex:none;font-size:1.5em;color:#c9a84c;transition:transform .25s}'+
      '.hc-card.open .hc-chev{transform:rotate(-90deg)}'+
      '.hc-body{display:none;border-top:1px solid rgba(201,168,76,.35);padding:6px 10px 12px}'+
      '.hc-card.open .hc-body{display:block}'+
      '.hc-sec{font-size:.8em;font-weight:bold;color:#8a6d1f;margin:8px 6px 4px}'+
      '.hc-row{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid rgba(0,0,0,.07);cursor:pointer;border-radius:10px}'+
      '.hc-row:last-child{border-bottom:none}'+
      '.hc-row.playing{background:rgba(201,168,76,.14)}'+
      '.hc-badge{flex:none;position:relative;width:44px;height:44px}'+
      '.hc-badge img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:.95}'+
      '.hc-badge .n{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:.8em;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5)}'+
      '.hc-badge .n span{background:#00897B;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center}'+
      '.hc-txt{flex:1;min-width:0}'+
      '.hc-ar{font-family:"Amiri","Scheherazade New",serif;font-size:1.25em;line-height:1.9;color:#1a1a2e}'+
      '.hc-meta{font-size:.74em;color:#666;line-height:1.7;margin-top:2px}'+
      '.hc-play{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:#c9a84c;color:#1a1a2e;font-size:.95em;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)}'+
      '.hc-play:active{transform:scale(.95)}'+
      '.hc-hint{font-size:.72em;color:#777;text-align:center;margin:10px 0 0}';
    document.head.appendChild(st);
  }
  function openInApp(maqam,i){
    try{ if(window._hcAudio){ window._hcAudio.pause(); } }catch(e){}
    window.location.href=APP_URL+'#hclip='+encodeURIComponent(maqam)+':'+(i+1);
  }
  function build(maqam, clips){
    injectCSS();
    var card=document.createElement('div'); card.className='card hc-card'; card.id='hashemiClipsCard';
    card.innerHTML=
      '<div class="hc-head" id="hcHead"><div class="hc-ico">🎼</div><div class="hc-ttl"><div class="t">نمونههای اجرا شده</div><div class="s">'+clips.length+' قطعهٔ آموزشی — استاد سید حمیدالله هاشمی</div></div><div class="hc-chev">‹</div></div>'+
      '<div class="hc-body"><div class="hc-sec">نمونههای اجرا شده — '+clips.length+' قطعه (مقام '+esc(maqam)+')</div><div id="hcList"></div>'+
      '<div class="hc-hint">▶ پیششنود همینجا — با لمس هر فراز، در پخشکنندهٔ اصلی باز میشود (تکرار، تقلید، تمرین و ضبط)</div></div>';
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
      var meta=[v.fa, c.name, c.duration].filter(Boolean).map(esc).join(' | ');
      var row=document.createElement('div'); row.className='hc-row';
      row.innerHTML='<div class="hc-badge"><img src="../tazhib/shamsa.png" alt=""><div class="n"><span>'+(i+1)+'</span></div></div>'+
        '<div class="hc-txt"><div class="hc-ar">'+esc(v.ar)+'</div><div class="hc-meta">'+meta+'</div></div>'+
        '<button class="hc-play" title="پیششنود">&#9654;</button>';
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
      var titles=document.querySelectorAll('.legend-title'), anchor=null;
      for(var i=0;i<titles.length;i++){ if(/ترکیبات آن/.test(titles[i].textContent)){ anchor=titles[i]; break; } }
      if(anchor){ anchor.parentNode.insertBefore(card,anchor); return; }
      var cards=document.querySelectorAll('.app > .card'), piano=null;
      for(var j=0;j<cards.length;j++){ var h2=cards[j].querySelector(':scope > h2'); if(h2 && /شروع\s*می\u200c?شود|پیانوی تعاملی/.test(h2.textContent)){ piano=cards[j]; break; } }
      if(piano){ piano.insertAdjacentElement('afterend',card); return; }
      (document.querySelector('.app')||document.body).appendChild(card);
    }catch(e){ console.warn('hashemi clips', e); }
  });
})();
