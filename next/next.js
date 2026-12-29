// 윤에스엔씨 새 화면(미리보기) — ① 첫 화면 체험 ② 홍보물 구성 고르기 ③ 유형별 문의. 저장·추적 없음(문의 보내기만 기존 접수함으로)
(function(){
  var $=function(i){return document.getElementById(i)},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  // ① 문의 한 건을 접수 → 마감까지. 앞에서 고른 것이 뒤 화면에 그대로 따라온다
  if($('demo')){
    var step=0,slot='',ph={},db=$('db'),da=$('da'),rail=[].slice.call(document.querySelectorAll('.rail li')),NAME=['바꾸기 전','바꾼 부품','온수 온도'],moved=false,dz=$('dz'),DZ=['여기서 처음 등록한 고객 이름과 연락처가 끝까지 이어집니다','접수한 고객 정보를 견적서에 그대로 불러옴','방문 주소와 연락처가 기사 화면에 그대로 감','찍은 사진이 이 고객의 작업 기록에 저장됨','처음 상담부터 작업 완료까지 한곳에서 확인'];
    var row=function(a,b){return '<li><span>'+esc(a)+'</span><b>'+esc(b)+'</b></li>'},btn=function(t,c){return '<button type="button" class="bt '+(c||'bl')+' wd" data-go>'+t+'</button>'};
    var V=[
      function(){return['<p class="dk">방금 들어온 문의 · 홈페이지에서 고객이 직접 접수</p><h2>온수가 미지근해요</h2><p>가나구 예시동 · 사진 1장</p><ul>'+row('보일러','8년 사용')+row('고객이 원하는 방문 시간','내일 오후')+'</ul>',btn('상담 접수하기')]},
      function(){return['<p class="dk">견적서 작성 · 상담 내용이 그대로 들어와 있습니다</p><h2>합계 150,000원</h2><p>온수가 미지근해요 · 금액은 예시</p><ul>'+row('점검과 부품','120,000원')+row('출장','30,000원')+'</ul>',btn('고객이 이 견적으로 진행하기로 함')]},
      function(){return['<p class="dk">방문 일정·기사 배정 · 고객이 내일 오후를 골랐습니다</p><h2>내일 몇 시에 갈까요?</h2><p>기사의 빈 시간만 보입니다</p><ul>'+row('견적','150,000원')+'</ul>','<div class="two2"><button type="button" class="bt sl" data-slot="오후 2시">오후 2시</button><button type="button" class="bt sl" data-slot="오후 4시">오후 4시</button></div>']},
      function(){var n=Object.keys(ph).length;return['<p class="dk">시공 사진 등록 · 내일 '+esc(slot)+'</p><h2>'+(n<3?'사진 '+(3-n)+'장이 빠졌습니다':'사진이 다 있습니다')+'</h2><p>칸을 눌러 채워 보세요</p><div class="ph">'+NAME.map(function(x,i){return '<button type="button" data-ph="'+i+'" aria-pressed="'+!!ph[i]+'">'+x+(ph[i]?'<br>찍음':'')+'</button>'}).join('')+'</div>',n<3?'<button type="button" class="bt wd" aria-disabled="true">다 찍어야 끝낼 수 있습니다</button>':btn('작업 완료')]},
      function(){return['<p class="dk">작업 완료</p><h2>오늘 한 건, 빠진 것 없음</h2><p>온수가 미지근해요 · 내일 '+esc(slot)+'</p><ul>'+row('받은 돈','150,000원')+row('견적과 차이','없음')+row('사진','3장')+'</ul>','<a class="bt bl wd" href="/next/contact/?type=onloop&amp;pick='+encodeURIComponent('시범 사용 문의')+'">우리 회사도 시범 사용 문의</a><button type="button" class="bt sl wd" data-again>처음부터 다시</button>']}
    ];
    var draw=function(focus){var v=V[step]();db.innerHTML=v[0];da.innerHTML=v[1];if(dz)dz.textContent=DZ[step];rail.forEach(function(l,i){l.className=i<step?'ok':i===step?'on':'';if(i===step)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});if(focus){var b=step===3?db.querySelector('[data-ph][aria-pressed=false]')||da.querySelector('button'):da.querySelector('button,a');if(b)b.focus({preventScroll:true})}};
    $('demo').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      if('go' in b.dataset){step++;draw(1)}else if(b.dataset.slot){slot=b.dataset.slot;step=3;draw(1)}else if(b.dataset.ph){ph[b.dataset.ph]=1;draw(1)}else if('again' in b.dataset){step=0;slot='';ph={};draw(1)}});
    draw();
  }
  // ①-2 우리 회사 이용료 — 요금은 form 의 data-plans(이름:월 요금:기사 수 한도, 0=제한 없음)·data-setup 한 곳에서 읽음
  var ff=$('feef');if(ff){var P=ff.dataset.plans.split(',').map(function(x){x=x.split(':');return{n:x[0],m:+x[1],c:+x[2]}}),S=+ff.dataset.setup,v={t:3,o:0},won=function(x){return Math.round(x).toLocaleString('ko-KR')+'원'};
    var calc=function(){var a=$('fa').checked,p=v.t>P[1].c?P[2]:(v.t>P[0].c||v.o>0||a)?P[1]:P[0],why=p===P[2]?'기사 '+(P[1].c+1)+'명 이상은 BUSINESS 입니다.':p===P[1]?(v.t>P[0].c?'BASIC 은 기사 '+P[0].c+'명까지입니다.':a?'기사 배정·주간 일정은 PRO 부터 들어 있습니다.':'사무실 직원이 따로 일하시면 역할별 화면이 있는 PRO 가 맞습니다.'):'기사 '+P[0].c+'명까지, 접수·견적·사진·고객 기록.';
      $('ft').textContent=v.t;$('fo').textContent=v.o;$('fpn').textContent=p.n;$('fw').textContent=why;$('f1').textContent=won(p.m+S);$('f1v').textContent=won((p.m+S)*1.1);$('fm').textContent=won(p.m*1.1)};
    ff.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(!b)return;var k=b.dataset.k;v[k]=Math.max(k==='t'?1:0,Math.min(30,v[k]+ +b.dataset.d));calc()});ff.addEventListener('change',calc);calc()}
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
      var c=window.ONLOOP||{};if(!c.url||!c.anon){ms.textContent='지금은 온라인 접수가 되지 않습니다. ysnc@snc9450.com 으로 보내 주세요.';return}
      var d={company:f.company.value,name:f.elements.name.value,phone:f.phone.value,topic:f.topic.value,message:(f.pick.value?'['+f.pick.value+'] ':'')+f.message.value,agree:true,page:location.origin+location.pathname};
      busy=true;ms.textContent='보내는 중입니다.';var a=new AbortController(),tm=setTimeout(function(){a.abort()},12000);
      fetch(c.url.replace(/\/$/,'')+'/rest/v1/leads',{method:'POST',signal:a.signal,headers:{apikey:c.anon,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({site:'ysnc',payload:{form:'ysnc-partner',data:d,track:{}}})})
       .then(function(r){if(!r.ok)throw 0;f.reset();ms.textContent='접수되었습니다. 남겨 주신 번호로 연락드리겠습니다.'}).catch(function(){ms.textContent='보내지 못했습니다. 잠시 뒤 다시 누르시거나 ysnc@snc9450.com 으로 보내 주세요.'}).then(function(){clearTimeout(tm);busy=false})})}
})();
