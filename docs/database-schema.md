# DB 테이블 설계

데이터베이스는 PostgreSQL + PostGIS를 사용한다. Prisma schema에서는 위도/경도를 숫자 컬럼으로 관리하고, 실제 bounds 검색은 `lat/lng` 복합 인덱스와 raw SQL을 병행할 수 있게 둔다. 운영 DB에는 PostGIS 확장을 활성화한다.

## extensions

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

## buildings

CityMobile 건물 단위 데이터.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | cuid | 내부 ID |
| `externalBuildingId` | int unique | CityMobile 건물 ID |
| `name` | text | 건물명 |
| `propertyTypeId` | int nullable | CityMobile property type |
| `prefecture` | text | 도도부현 |
| `ward` | text | 구/시/군 |
| `wardId` | int nullable | CityMobile ward ID |
| `address` | text | 나머지 주소 |
| `lat` | decimal | 위도 |
| `lng` | decimal | 경도 |
| `builtDate` | date nullable | 준공일 |
| `buildingStructure` | text nullable | 건물 구조 |
| `totalFloors` | int nullable | 총 층수 |
| `totalUnits` | int nullable | 총 세대 수 |
| `shopTel` | text nullable | 문의 전화 |
| `hasPanoramaView` | boolean | 파노라마 여부 |
| `rawPayload` | jsonb nullable | 원본 건물 payload |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

인덱스:

- unique `externalBuildingId`
- `(lat, lng)`
- `builtDate`

## rooms

공실 방 단위 데이터. 지도 리스트의 주 검색 대상이다.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | cuid | 내부 ID |
| `externalRoomId` | int unique | CityMobile room ID |
| `buildingId` | cuid FK | `buildings.id` |
| `externalBuildingId` | int | CityMobile building ID 중복 저장 |
| `name` | text | 방 이름/호수 |
| `floor` | int nullable | 해당 층 |
| `story` | int nullable | 건물 총 층수 |
| `rent` | int | 월세 |
| `managementFee` | int | 관리비, null이면 0 저장 |
| `totalMonthlyCost` | int | `rent + managementFee` |
| `floorPlan` | text | 방 구조 |
| `area` | decimal | 전용 면적 |
| `depositFee` | decimal nullable | 보증금. 원본 의미는 월세 배수로 추정 |
| `keyMoney` | decimal nullable | 사례금. 원본 의미는 월세 배수로 추정 |
| `sourceUpdatedAt` | timestamp nullable | CityMobile 방 updatedAt |
| `firstSeenAt` | timestamp | 우리 DB에서 처음 발견한 시각 |
| `lastSeenAt` | timestamp | 마지막 성공 배치에서 확인된 시각 |
| `reactivatedAt` | timestamp nullable | soft delete 후 재등장 시각 |
| `deletedAt` | timestamp nullable | soft delete 시각 |
| `isActive` | boolean | 현재 활성 공실 여부 |
| `rawPayload` | jsonb nullable | 원본 방 payload |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

인덱스:

- unique `externalRoomId`
- `buildingId`
- `(isActive, firstSeenAt)`
- `(isActive, totalMonthlyCost)`
- `(isActive, area)`
- `(isActive, floorPlan)`
- `sourceUpdatedAt`

## accesses

건물별 교통 접근 정보.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | cuid | 내부 ID |
| `buildingId` | cuid FK | `buildings.id` |
| `lineId` | int nullable | 노선 ID |
| `lineName` | text | 노선명 |
| `stationId` | int nullable | 역 ID |
| `stationName` | text | 역명 |
| `minutesOfWalkingStation` | int | 역 도보 시간 |
| `busStation` | text nullable | 버스 정류장 |
| `minutesOnBus` | int | 버스 탑승 시간 |
| `minutesOfWalkingBus` | int | 버스 정류장 도보 시간 |
| `sortOrder` | int | 표시 순서 |

인덱스:

- `buildingId`
- `(buildingId, minutesOfWalkingStation)`

## room_photos

MVP UI에서는 이미지를 사용하지 않지만, 원본 데이터를 보존하기 위한 선택 테이블이다.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | cuid | 내부 ID |
| `roomId` | cuid FK | `rooms.id` |
| `externalPhotoId` | int nullable | CityMobile 사진 ID |
| `src` | text | 이미지 URL |
| `alt` | text nullable | alt |
| `sortOrder` | int | 정렬 |
| `sourceUpdatedAt` | timestamp nullable | 원본 updatedAt |

## building_photos

MVP UI에서는 이미지를 사용하지 않지만, 원본 데이터를 보존하기 위한 선택 테이블이다.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | cuid | 내부 ID |
| `buildingId` | cuid FK | `buildings.id` |
| `externalPhotoId` | int nullable | CityMobile 사진 ID |
| `src` | text | 이미지 URL |
| `alt` | text nullable | alt |
| `sortOrder` | int | 정렬 |
| `sourceUpdatedAt` | timestamp nullable | 원본 updatedAt |

## sync_runs

배치 실행 이력.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | cuid | 내부 ID |
| `status` | enum | `RUNNING`, `SUCCESS`, `FAILED` |
| `startedAt` | timestamp | 시작 시각 |
| `finishedAt` | timestamp nullable | 종료 시각 |
| `totalPages` | int nullable | 전체 페이지 수 |
| `fetchedPages` | int | 수집 완료 페이지 수 |
| `buildingsUpserted` | int | upsert 건물 수 |
| `roomsUpserted` | int | upsert 방 수 |
| `roomsSoftDeleted` | int | soft delete 방 수 |
| `errorMessage` | text nullable | 실패 사유 |

## users

개인용 로그인 사용자.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | cuid | 내부 ID |
| `email` | text unique | 로그인 ID |
| `passwordHash` | text | 비밀번호 해시 |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

## sessions

간단한 세션 쿠키 인증.

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | cuid | 내부 ID |
| `tokenHash` | text unique | 세션 토큰 해시 |
| `userId` | cuid FK | 사용자 ID |
| `expiresAt` | timestamp | 만료 시각 |
| `createdAt` | timestamp | 생성 시각 |
