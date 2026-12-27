// 윤에스엔씨 새 화면(미리보기) — ① 첫 화면 체험 ② 홍보물 구성 고르기 ③ 유형별 문의. 저장·추적 없음(문의 보내기만 기존 접수함으로)
(function(){
  var $=function(i){return document.getElementById(i)},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  // ① 문의 한 건을 접수 → 마감까지. 앞에서 고른 것이 뒤 화면에 그대로 따라온다
  if($('demo')){
    var step=0,slot='',ph={},db=$('db'),da=$('da'),rail=[].slice.call(document.querySelectorAll('.rail li')),NAME=['바꾸기 전','바꾼 부품','온수 온도'],moved=false;
    var row=function(a,b){return '<li><span>'+esc(a)+'</span><b>'+esc(b)+'</b></li>'},btn=function(t,c){return '<button type="button" class="bt '+(c||'bl')+' wd" data-go>'+t+'</button>'};
    var V=[
      function(){return['<p class="dk">방금 들어온 문의</p><h2>온수가 미지근해요</h2><p>가나구 예시동 · 사진 1장</p><ul>'+row('보일러','8년 사용')+row('편한 때','내일 오후')+'</ul>',btn('작업으로 만들기')]},
      function(){return['<p class="dk">견적 · 증상이 이미 적혀 있습니다</p><h2>합계 150,000원</h2><p>온수가 미지근해요 · 금액은 예시</p><ul>'+row('점검과 부품','120,000원')+row('출장','30,000원')+'</ul>',btn('이 견적으로 정하기')]},
      function(){return['<p class="dk">일정 · 고객이 내일 오후를 골랐습니다</p><h2>내일 몇 시에 갈까요?</h2><p>빈 시간만 보입니다</p><ul>'+row('견적','150,000원')+'</ul>','<div class="two2"><button type="button" class="bt sl" data-slot="오후 2시">오후 2시</button><button type="button" class="bt sl" data-slot="오후 4시">오후 4시</button></div>']},
      function(){var n=Object.keys(ph).length;return['<p class="dk">현장 · 내일 '+esc(slot)+'</p><h2>'+(n<3?'사진 '+(3-n)+'장이 빠졌습니다':'사진이 다 있습니다')+'</h2><p>칸을 눌러 채워 보세요</p><div class="ph">'+NAME.map(function(x,i){return '<button type="button" data-ph="'+i+'" aria-pressed="'+!!ph[i]+'">'+x+(ph[i]?'<br>찍음':'')+'</button>'}).join('')+'</div>',n<3?'<button type="button" class="bt wd" aria-disabled="true">다 찍어야 끝낼 수 있습니다</button>':btn('현장 끝내기')]},
      function(){return['<p class="dk">마감</p><h2>오늘 한 건, 빠진 것 없음</h2><p>온수가 미지근해요 · 내일 '+esc(slot)+'</p><ul>'+row('받은 돈','150,000원')+row('견적과 차이','없음')+row('사진','3장')+'</ul>','<a class="bt bl wd" href="/next/contact/?type=onloop">우리 회사에도 써 보고 싶습니다</a><button type="button" class="bt sl wd" data-again>처음부터 다시</button>']}
    ];
    var draw=function(focus){var v=V[step]();db.innerHTML=v[0];da.innerHTML=v[1];rail.forEach(function(l,i){l.className=i<step?'ok':i===step?'on':'';if(i===step)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});if(focus){var b=step===3?db.querySelector('[data-ph][aria-pressed=false]')||da.querySelector('button'):da.querySelector('button,a');if(b)b.focus({preventScroll:true})}};
    $('demo').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      if('go' in b.dataset){step++;draw(1)}else if(b.dataset.slot){slot=b.dataset.slot;step=3;draw(1)}else if(b.dataset.ph){ph[b.dataset.ph]=1;draw(1)}else if('again' in b.dataset){step=0;slot='';ph={};draw(1)}});
    draw();
  }
  // ② 구성 고르기 → 문의 주소에 담아 보냄
  var cf=$('cf');if(cf){var n=0,up=function(){var r=cf.querySelector('[name=p]:checked'),v=+r.dataset.v+n,s=r.dataset.t+(v?', 30초 영상 '+v+'편':'');$('n').textContent=n;$('sum').textContent=s;$('go').href='/next/contact/?type=store&pick='+encodeURIComponent('홍보물 제작 '+r.value+': '+s)};
    cf.addEventListener('change',up);cf.addEventListener('submit',function(e){e.preventDefault();location.href=$('go').href});cf.addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(b){n=Math.max(0,Math.min(5,n+ +b.dataset.n));up()}});up()}
  // ③ 유형별 문의
  var f=$('f');if(f){var q=new URLSearchParams(location.search),bs=[].slice.call(document.querySelectorAll('.ty button')),ms=$('ms'),busy=false;
    var set=function(b){bs.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});$('ft').textContent=b.textContent;f.topic.value=b.dataset.v;f.message.placeholder=b.dataset.h};
    bs.forEach(function(b){b.onclick=function(){set(b)}});var t=bs.filter(function(b){return b.dataset.t===q.get('type')})[0];if(t)set(t);
    var pk=(q.get('pick')||'').slice(0,80);if(pk){f.pick.value=pk;$('pk').textContent='고르신 것: '+pk;$('pk').hidden=false}
    f.addEventListener('input',function(e){e.target.removeAttribute('aria-invalid')});
    f.addEventListener('submit',function(e){e.preventDefault();if(busy)return;if(f.website.value){ms.textContent='접수되었습니다.';return}
      var bad=!f.company.value.trim()?[f.company,'회사 이름을']:!f.elements.name.value.trim()?[f.elements.name,'성함을']:f.phone.value.replace(/\D/g,'').length<9?[f.phone,'전화번호를 숫자로']:null;
      if(bad){ms.textContent=bad[1]+' 적어 주세요.';bad[0].setAttribute('aria-invalid','true');bad[0].focus();return}
      if(!f.agree.checked){ms.textContent='개인정보 수집에 동의해 주셔야 답을 드릴 수 있습니다.';f.agree.focus();return}
      var c=window.ONLOOP||{};if(!c.url||!c.anon){ms.textContent='지금은 온라인 접수가 되지 않습니다. 010-9776-9450 으로 전화 주세요.';return}
      var d={company:f.company.value,name:f.elements.name.value,phone:f.phone.value,topic:f.topic.value,message:(f.pick.value?'['+f.pick.value+'] ':'')+f.message.value,agree:true,page:location.origin+location.pathname};
      busy=true;ms.textContent='보내는 중입니다.';var a=new AbortController(),tm=setTimeout(function(){a.abort()},12000);
      fetch(c.url.replace(/\/$/,'')+'/rest/v1/leads',{method:'POST',signal:a.signal,headers:{apikey:c.anon,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({site:'ysnc',payload:{form:'ysnc-partner',data:d,track:{}}})})
       .then(function(r){if(!r.ok)throw 0;f.reset();ms.textContent='접수되었습니다. 남겨 주신 번호로 연락드리겠습니다.'}).catch(function(){ms.textContent='보내지 못했습니다. 잠시 뒤 다시 누르시거나 010-9776-9450 으로 전화 주세요.'}).then(function(){clearTimeout(tm);busy=false})})}
})();
