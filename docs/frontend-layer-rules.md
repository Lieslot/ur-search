# 프론트엔드 레이어 규칙

참조: `uenoyama-dominosoft/mmwave_server_frontend`의 `docs/ディレクトリ構成.md`와 ESLint import 제한 규칙.

## 원칙

- 데이터 흐름은 한 방향으로 유지한다.
- 조회 계열은 `computed` 중심으로 선언적으로 작성한다.
- 업데이트 계열은 controller/use-case 함수로 명령적으로 작성한다.
- Vue SFC는 `ui`에 둔다.
- 전역 상태는 Pinia `stores`에 둔다.
- 일시적이고 국소적인 상태는 `local-states`에 둔다.

## 디렉터리

- `src/ui`
  - Vue SFC.
  - 화면의 트리 구조에 맞춰 하위 디렉터리를 나눈다.
  - 여러 화면에서 쓰는 컴포넌트는 가장 가까운 공통 조상 디렉터리의 `shared`에 둔다.
- `src/presenters`
  - store 상태를 표시용 값으로 가공하는 composable.
  - 상태를 직접 보유하지 않는다.
  - 원칙적으로 `computed` 중심으로 구성한다.
- `src/controllers`
  - 사용자 이벤트를 받아 store/use-case에 전달한다.
  - 상태를 직접 보유하지 않는다.
  - 라우터 사용이 필요하면 이 레이어에서만 사용한다.
- `src/stores`
  - Pinia store.
  - API 결과, 필터, 선택된 건물, sync 상태 등 전역 상태를 관리한다.
- `src/clients`
  - 백엔드 API 통신 클라이언트.
  - fetch 래퍼와 타입을 둔다.
- `src/local-states`
  - 특정 UI에서만 쓰는 일시 상태 composable.
  - 예: 지도 bounds, localStorage 복원/저장.
- `src/use-cases`
  - 여러 UI에서 공유되는 이벤트 처리 흐름.
  - 예: 지도 bounds 변경 시 검색 실행, 수동 동기화 실행.
- `src/models`
  - 도메인 타입과 도메인 로직.
- `src/utils`
  - 앱에 의존하지 않는 범용 유틸.

## 의존 방향

허용 방향:

- `ui` -> `controllers`, `presenters`, `models`, `utils`
- `controllers` -> `stores`, `presenters`, `models`, `utils`
- `presenters` -> `stores`, `models`, `utils`
- `stores` -> `clients`, `models`, `utils`
- `clients` -> `models`, `utils`
- `use-cases` -> `controllers`, `presenters`, `models`, `utils`
- `local-states` -> `stores`, `models`, `utils`
- `models` -> 외부 라이브러리 또는 `utils`
- `utils` -> 외부 라이브러리만

금지 방향:

- `models`와 `utils`는 UI/store/client를 참조하지 않는다.
- `clients`는 store/UI를 참조하지 않는다.
- `stores`는 UI/controller/presenter를 참조하지 않는다.
- `ui`는 `clients`를 직접 호출하지 않는다.

## 이 프로젝트 적용

- `MapSearchPage.vue`는 화면 조립만 담당한다.
- 지도 이벤트와 카드 클릭 이벤트는 controller composable로 위임한다.
- 방 카드 표시 포맷은 presenter에서 계산한다.
- API 호출은 `clients/searchClient.ts`, `clients/authClient.ts`, `clients/adminClient.ts`에 둔다.
- 지도 위치/필터/정렬 localStorage 복원은 `local-states/usePersistedSearchState.ts`에서 담당한다.
