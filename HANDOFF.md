# 라임 작업 인수인계 (2026-12-19)

## 구조
- 앱 소스: `src/` 모듈 → `python3 build.py` → 루트 `index.html`
  - `src/head.html`, `src/body.html`
  - `src/css/` 테마별 스타일 (`tokens`, `layout`, `home`, `components`, `overlays`, `stocks`, `plan`, `chrome`, `assets`, `discover`, `theme`, `motion`, `polish`, `share`)
  - `src/js/` 도메인별 스크립트 (`core`, `api-auth`, `load`, `render`, `pension`, `privacy`, `goal`, `home`, `stocks`, `health`, `news`, `nav`, `report`, `push`, `calendar`, `watch`, `balance`, `quotes`, `boot`, `discover`, `buddy`, `a11y`, `assets`, `ui`)
  - CSS/JS 이어 붙이는 순서는 `build.py`의 `CSS_FILES` / `JS_FILES`에 고정. 캐스케이드와 초기화 순서가 바뀌므로 순서를 바꾸지 말 것
  - `build.py`가 `__API__`(Apps Script 웹앱 URL)와 `__VAPID__`(푸시 공개키)를 채움
- 확인: `python3 verify.py` 또는 `python3 build.py --check`
  - `src/body.html` 인라인 핸들러가 빌드된 JS 함수와 맞는지
  - JS의 `$('...')` / `getElementById('...')` ID가 HTML 또는 동적 마크업에 있는지
  - `index.html`이 `src/`와 같고 `__API__` / `__VAPID__`가 남아 있지 않은지
  - 빌드된 `<script>`가 `node --check`를 통과하는지
  - 공유 안심 모드·발굴 주간 기록·일정 요약 UI 문자열이 빌드에 들어 있는지
- 배포: index.html·아이콘을 GitHub(paradox9408/lime) main에 올리면 Vercel(limeport.vercel.app) 자동 배포
- 공개 매크로 숫자: `api/macro.js` → `/api/macro`
  - ForexFactory 주간 JSON(`ff_calendar_thisweek.json`, `ff_calendar_nextweek.json`)과 ShowMyTrades 공개 USD 캘린더를 합쳐 `previous`/`forecast`/`actual`만 반환
  - 숫자는 업스트림 값만 쓰고 비어 있으면 비워 둠. CDN 캐시 `s-maxage=3600, stale-while-revalidate=7200`
  - 일정 탭이 `/api/macro`를 same-origin으로 받아 날짜(±1일)와 지표 키워드로 카드에 `이전 · 예상`을 붙임. `PCE 물가 · GDP`처럼 한 카드에 여러 지표가 있으면 각각 표시
  - 피드에 없으면 Investing.com 링크로 폴백. `sw.js`는 알림만 담당하고 `/api/macro`·`index.html`을 캐시하지 않음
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
