# UR Search 사양

## 개요

UR Search는 CityMobile의 도쿄도 매물 데이터를 1시간마다 수집해 자체 DB에 저장하고, 사용자가 Google Maps에서 보고 있는 지도 영역 안의 공실 방을 검색하는 개인용 웹 앱이다.

사용자 검색 시 CityMobile API를 직접 호출하지 않는다. 사용자 요청은 항상 우리 API가 PostgreSQL/PostGIS에 저장된 데이터를 조회해 처리한다.

## 기술 스택

- Frontend: TypeScript, Vue.js, Pinia, Google Maps JavaScript API
- Backend: TypeScript, Hono
- ORM: Prisma
- Database: PostgreSQL + PostGIS
- Scheduler: 서버 프로세스 내 1시간 주기 sync job
- 배포: AWS 예정, 현재 문서/구현에서는 고려하지 않음

## 화면 동작

### 초기 상태

- 기본 지도 중심은 신주쿠 부근이다.
- 기본 zoom은 13이다.
- 필터는 비어 있는 상태로 시작한다.
- 지도 위치, zoom, 필터, 정렬은 `localStorage`에 저장하고 다음 접속 시 복원한다.
- 기본 정렬은 신규순이다.

### 지도 검색

- 사용자가 지도를 이동하거나 확대/축소하면 현재 Google Maps bounds를 기준으로 검색한다.
- API는 지도 bounds 안에 있는 활성 공실 방만 반환한다.
- 지도 bounds 밖의 방은 필터 조건에 맞더라도 표시하지 않는다.

### 마커

- 지도 마커 단위는 건물이다.
- 마커에는 해당 건물의 현재 조건에 맞는 공실 방 개수를 표시한다.
- 공실 방이 없는 건물은 지도에 표시하지 않는다.
- 마커 클러스터링을 사용한다.
- 마커를 클릭하면 해당 건물의 방만 리스트에 표시한다.
- 선택된 마커를 다시 클릭하면 건물 선택을 해제하고 현재 bounds 전체 리스트로 돌아간다.
- 서로 다른 건물이 같은 좌표 또는 매우 가까운 좌표를 가질 수 있으므로, 가능한 한 개별 마커로 분리한다. 화면 밀도가 높을 때는 클러스터링에 맡긴다.

### 리스트

- 리스트는 방 단위로 표시한다.
- 건물별 그룹핑은 하지 않는다.
- 방 카드 전체를 클릭하면 CityMobile 원본 상세를 새 탭으로 연다.
- 원본 상세 URL은 `https://www.citymobile.co.jp/catalog/{buildingId}/{roomId}` 형식으로 생성한다.
- 이미지는 MVP에서 표시하지 않는다.

방 카드 표시 항목:

- 건물명
- 월세
- 관리비 포함 월 비용
- 방 구조
- 면적
- 주소
- 가장 가까운 역, 노선, 도보 시간
- 건축 연도

## 필터

필터는 지도 bounds 조건과 교집합으로 적용한다.

MVP 필터:

- 관리비 포함 월 비용
  - 하한/상한 모두 지원
  - 1만엔 단위
  - 계산식: `rent + managementFee`
  - `managementFee`가 `null`이면 `0`으로 처리
- 면적
  - 하한/상한 모두 지원
  - 5㎡ 단위
- 방 구조
  - 고정 목록 기반 다중 선택
- 건물 연식
  - 5년 이하, 10년 이하, 15년 이하, 20년 이하, 25년 이하, 30년 이하
  - 현재 날짜와 `builtDate` 기준으로 계산

MVP에서 제외:

- 키워드 검색
- 도보 시간 필터
- 이미지 기반 필터

## 정렬

지원 정렬:

- 신규순: `firstSeenAt DESC`
- 월 비용 낮은순: `totalMonthlyCost ASC`
- 월 비용 높은순: `totalMonthlyCost DESC`
- 건축연도 최신순: `builtDate DESC`

신규순의 기준은 CityMobile `updatedAt`이 아니라 우리 DB의 `firstSeenAt`이다.

## 데이터 수집

### 수집 범위

- 도쿄도만 수집한다.
- CityMobile API 요청의 `prefectureId`는 `13`을 사용한다.

### 수집 방식

- 1시간마다 전체 재수집한다.
- CityMobile API는 배치에서만 호출한다.
- 사용자 검색 중에는 CityMobile API를 호출하지 않는다.
- CityMobile API 요청의 `itemsDisplayedNumber`는 10으로 둔다.
- `page=1`부터 `totalPage`까지 순회한다.

### 신규/갱신/삭제 정책

- 수집된 `roomId`가 DB에 처음 등장하면 `firstSeenAt`을 현재 배치 시각으로 저장한다.
- 기존 방이면 `firstSeenAt`은 변경하지 않는다.
- 매 배치에서 확인된 방은 `lastSeenAt`을 현재 배치 시각으로 갱신한다.
- CityMobile의 `vacantRoomsInfo[].updatedAt`은 `sourceUpdatedAt`으로 별도 저장한다.
- 전체 페이지 수집이 성공한 경우에만 이번 배치에서 보이지 않은 활성 방을 soft delete한다.
- soft delete는 `deletedAt`을 채우고 `isActive=false`로 처리한다.
- soft delete된 방이 나중에 다시 등장하면 `firstSeenAt`은 유지하고 `reactivatedAt`을 갱신한다.
- 배치 실패 시 기존 데이터는 유지하고 soft delete를 수행하지 않는다.
- 건물 row는 유지한다. 활성 공실 방이 없으면 지도/리스트에서 숨긴다.

## 인증

- 개인용 앱이므로 간단한 로그인 기능을 둔다.
- MVP는 단일 사용자 계정을 환경변수로 관리하고 세션 쿠키를 발급하는 방식으로 구현한다.

## 수동 갱신

- 자동 1시간 배치 외에 수동 갱신 API를 제공한다.
- 로그인된 사용자만 수동 갱신을 실행할 수 있다.
- 이미 동기화가 실행 중이면 중복 실행하지 않고 현재 상태를 반환한다.

## API

### POST `/api/auth/login`

단일 사용자 로그인.

### POST `/api/auth/logout`

세션 쿠키 제거.

### GET `/api/auth/me`

현재 로그인 상태 확인.

### GET `/api/map-search`

지도 bounds와 필터를 받아 markers와 rooms를 함께 반환한다.

쿼리 파라미터:

- `north`
- `south`
- `east`
- `west`
- `minTotalMonthlyCost`
- `maxTotalMonthlyCost`
- `minArea`
- `maxArea`
- `floorPlans`
- `maxBuildingAge`
- `sort`
- `selectedBuildingId`

응답:

```json
{
  "markers": [
    {
      "buildingId": 1874,
      "lat": 35.770937,
      "lng": 139.673379,
      "vacantRoomCount": 3
    }
  ],
  "rooms": [
    {
      "roomId": 172390,
      "buildingId": 1874,
      "buildingName": "中台町住宅",
      "roomName": "5-514",
      "rent": 34500,
      "managementFee": 1400,
      "totalMonthlyCost": 35900,
      "floorPlan": "2K",
      "area": 27.44,
      "address": "東京都板橋区若木2-13-5",
      "nearestAccess": {
        "lineName": "東武東上線",
        "stationName": "上板橋駅",
        "walkMinutes": 14
      },
      "builtYear": 1961,
      "firstSeenAt": "2026-06-10T00:00:00.000Z",
      "sourceUpdatedAt": "2026-06-09T17:23:16.000+09:00",
      "sourceUrl": "https://www.citymobile.co.jp/catalog/1874/172390"
    }
  ]
}
```

### GET `/api/filter-options`

고정 필터 옵션을 반환한다.

### POST `/api/admin/sync`

수동 전체 재수집을 시작한다.

### GET `/api/admin/sync/status`

마지막 배치 상태와 현재 실행 여부를 반환한다.
