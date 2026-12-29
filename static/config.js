// 윤에스엔씨 공개 설정값 — 바닥글 사업자정보의 단 하나의 원본입니다.
// 값을 바꾼 뒤 `python3 tools/ysnc_biz.py` 를 돌리면 모든 쪽 바닥글에 같은 값이 들어갑니다.
// toss.clientKey: 토스페이먼츠 「테스트」 클라이언트 키(test_ck_ 또는 test_gck_ 로 시작)만 대표님이 넣습니다.
//   비밀 키(test_sk_·live_sk_)는 절대 넣지 않습니다. live_ 키는 화면이 거절합니다(실제 결제 없음).
// toss.billingClientKey: 정기결제(빌링) 상점아이디 bill_… 의 테스트 클라이언트 키. 일반 결제(pyoonsctwl)와 키가 다름.
window.YSNC = {
  "biz": {
    "name": "주식회사 윤에스엔씨",
    "ceo": "최현민",
    "bizNo": "824-87-03535",
    "mailOrderNo": "신고 준비 중(2027년 1월)",
    "address": "강원특별자치도 춘천시 충혼길52번길 10, 3층 305호-139 (온의동, 드림타워)",
    "tel": "010-9776-9450",
    "mail": "ysnc@snc9450.com"
  },
  "toss": {
    "clientKey": "test_ck_c19I3pv5gxBoQLmM0RxKIEtCvM4iRwUAG3",
    "billingClientKey": "test_ck_c19EoPSHMs7OLWW3MxM3WW8R1IZ13Q6CLr"
  }
};
