# 라임 작업 인수인계 (2026-12-06)

## 구조
- 앱 소스: src/ 안의 head.html, app.css, body.html, app.js → `python3 build.py` → index.html(루트)
  - build.py가 `__API__`(Apps Script 웹앱 URL)와 `__VAPID__`(푸시 공개키)를 채움
- 배포: index.html·아이콘을 GitHub(paradox9408/lime) main에 올리면 Vercel(limeport.vercel.app) 자동 배포
- API: Google Apps Script "라임 API" (apps-script/lime_api.gs = 에디터 사본)
  - FINNHUB 키는 사본에서 `__FINNHUB__`로 가려둠. 실제 키는 에디터/Script Properties에만 있음
  - 에디터 수정: 브라우저 창에서 monaco pushEditOperations로 old→new 교체 → 해시 확인
    (h=(h*31+codePoint)|0, FINNHUB 상수는 '__FINNHUB__'로 바꿔서 계산) → "Drive에 프로젝트 저장"
  - 현재 사본 해시: 940000266 (sheet2026 1회용 함수 포함, 지워도 됨)
  - API 바꿀 때마다 `var CV` 올리기(지금 '29') → 캐시 자동 비움. 배포는 준석이 직접

## 주의
- 저장소가 공개라서 apps-script 폴더와 매매 기록 같은 개인 데이터는 커밋하지 말 것
- 비밀번호·PIN·토큰·키는 절대 입력/커밋하지 않음 (준석이 직접)
- 피클 전용 키(LIME_PK)는 Script Properties에만 있음
