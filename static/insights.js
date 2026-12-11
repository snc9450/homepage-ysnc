// 윤에스엔씨 '소식 받기'·'전자책 알림' 폼 → leads(site 'ysnc'). 폼의 data-type·data-interest·data-form·data-ok 로 종류를 바꿈(기본 newsletter).
// 설정값(config.js)이 비어 있으면 연락처 안내만.
(function(){
  // 신호 약한 곳에서 접수 서버가 대답을 안 하면 12초 뒤 끊고 전화 안내로(상시④ 4호기 12/11, tools/qa/lead_timeout_check.js)
  function tfetch(u,o,ms){if(!window.AbortController)return fetch(u,o);var a=new AbortController(),t=setTimeout(function(){a.abort()},ms||12000);o=o||{};o.signal=a.signal;return fetch(u,o).then(function(r){clearTimeout(t);return r},function(e){clearTimeout(t);throw e})}

  var f=document.getElementById('nf');if(!f)return;
  var m=document.getElementById('nmsg'),busy=false;
  f.addEventListener('submit',function(e){e.preventDefault();if(busy)return;
    if(f.website.value){m.textContent='신청되었습니다.';return}
    var email=f.email.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){m.textContent='메일 주소를 확인해 주세요.';f.email.focus();return}
    if(!f.agree.checked){m.textContent='개인정보 수집에 동의해 주세요.';f.agree.focus();return}
    var topics=[].map.call(f.querySelectorAll('input[name=topic]:checked'),function(x){return x.value});
    var d=f.dataset,kind=d.type||'newsletter';
    var data={email:email,company:f.company.value.trim(),topics:topics.join(', '),agree:true,page:location.href,where:d.where||''};
    if(f.trade&&f.trade.value)data.trade=f.trade.value;
    var c=window.ONLOOP||{};
    if(!c.url||!c.anon){m.textContent='온라인 신청을 준비하고 있습니다. ysnc@snc9450.com 으로 메일을 보내 주세요(제목: "'+(d.mailword||'소식 받기')+'").';return}
    busy=true;m.textContent='보내는 중…';
    tfetch(c.url.replace(/\/$/,'')+'/rest/v1/leads',{method:'POST',headers:{apikey:c.anon,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({site:'ysnc',payload:{type:kind,interest:d.interest||kind,form:d.form||'ysnc-insights-newsletter',data:data,track:(window.LeadTrack?window.LeadTrack.get():{})}})})
     .then(function(r){if(!r.ok)throw 0;f.reset();m.textContent=d.ok||'신청되었습니다. 새 소식이 생기면 메일로 알려 드리겠습니다.'})
     .catch(function(){m.textContent='신청하지 못했습니다. 잠시 후 다시 시도하시거나 ysnc@snc9450.com 으로 알려 주세요.'})
     .then(function(){busy=false})});
})();
