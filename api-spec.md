
POST https://api.citymobile.co.jp/consumer/property/buildings

### request payload



```json
{
   "keyword":null,
   "prefectureId":13,
   "wardNames":null,
   "wards":null,
   "lineId":null,
   "stationNames":null,
   "stations":null,
   "maxRent":null,
   "minRent":null,
   "floorPlanGroups":[
      9
   ],
   "hasPanoramaPhoto":false,
   "maxArea":null,
   "minArea":null,
   "walkingTime":null,
   "buildingAge":null,
   "contractType":0,
   "facilities":[
      
   ],
   "features":[
      
   ],
   "isShowVacanciesOnly":false,
   "order":6,
   "page":1,
   "itemsDisplayedNumber":10,
   "propertyTypeId":[
      
   ]
}
```


### response


```json
    "count": 165,
    "totalPage": 17,
    "items": [
        {
            "id": 1575,
            "name": "グリーンタウン美住一番街",
            "propertyTypeId": 1,
            "prefecture": "東京都", // 도 
            "ward": "東村山市", // 시
            "wardId": 213,
            "address": "美住町1-4-1", // 거리 번지 주소
            "accesses": [
                {
                    "lineName": "西武新宿線", // 어떤 걸로 하면 좋을지
                    "lineId": 22007,
                    "stationName": "久米川駅",
                    "stationId": 2200720,
                    "minutesOfWalkingStation": 12,
                    "busStation": "",
                    "minutesOnBus": 0,
                    "minutesOfWalkingBus": 0
                }
            ],
            "builtDate": "1994-03-01", // 축년수
            "minFloorPlan": "1K", // 최소 방크기
            "maxFloorPlan": "4LDK", // 최대 방크기
            "minArea": 31,  // 최소 제곱 미터
            "maxArea": 90,  // 최대 제곱 미터
            "minRent": 63300, // 최소 야칭 
            "maxRent": 148300, // 최대 야칭
            "managementFee": null, // 관리비 
            "depositFee": null, 
            "keyMoney": null,
            "buildingStructure": "RC造", // 철근 콘크리트
            "totalFloors": 13,
            "totalUnits": 945,
            "shopTel": "0120-0606-44",
            "hasPanoramaView": false,
            // 얘는 딱히 필요 없어보이는데
            "buildingPhotos": [
                {
                    "id": 19193,
                    "src": "https://api.citymobile.co.jp/image/A00005617.jpg",
                    "alt": "グリーンタウン美住一番街＞外観",
                    "sort": 1,
                    "updatedAt": "2026年05月07日 12:34:27"
                },
                {
                    "id": 19192,
                    "src": "https://api.citymobile.co.jp/image/article_1575_1_5db270c45a897.jpg",
                    "alt": "グリーンタウン美住一番街＞キッチン",
                    "sort": 2,
                    "updatedAt": "2026年05月07日 12:34:27"
                },
                {
                    "id": 19185,
                    "src": "https://api.citymobile.co.jp/image/article_1575_1_5db270c47d7e7.jpg",
                    "alt": "グリーンタウン美住一番街＞リビングダイニング",
                    "sort": 3,
                    "updatedAt": "2026年05月07日 12:34:27"
                },
                {
                    "id": 19186,
                    "src": "https://api.citymobile.co.jp/image/article_1575_1_5db270c4a0446.jpg",
                    "alt": "グリーンタウン美住一番街＞洋室",
                    "sort": 4,
                    "updatedAt": "2026年05月07日 12:34:27"
                },
                {
                    "id": 19187,
                    "src": "https://api.citymobile.co.jp/image/article_1575_1_5db270c4bf8ab.jpg",
                    "alt": "グリーンタウン美住一番街＞洋室収納",
                    "sort": 5,
                    "updatedAt": "2026年05月07日 12:34:27"
                },
                {
                    "id": 19188,
                    "src": "https://api.citymobile.co.jp/image/article_1575_1_5db270c4df659.jpg",
                    "alt": "グリーンタウン美住一番街＞洗面台",
                    "sort": 6,
                    "updatedAt": "2026年05月07日 12:34:27"
                },
                {
                    "id": 19189,
                    "src": "https://api.citymobile.co.jp/image/article_1575_1_5db270c5101ab.jpg",
                    "alt": "グリーンタウン美住一番街＞浴室",
                    "sort": 7,
                    "updatedAt": "2026年05月07日 12:34:27"
                },
                {
                    "id": 19190,
                    "src": "https://api.citymobile.co.jp/image/article_1575_1_5db270c52bca6.jpg",
                    "alt": "グリーンタウン美住一番街＞玄関",
                    "sort": 8,
                    "updatedAt": "2026年05月07日 12:34:27"
                },
                {
                    "id": 19191,
                    "src": "https://api.citymobile.co.jp/image/article_1575_1_5db270c54d6e7.jpg",
                    "alt": "グリーンタウン美住一番街＞トイレ",
                    "sort": 9,
                    "updatedAt": "2026年05月07日 12:34:27"
                }
            ],
            "nearbyPhotos": [],
            "position": { // 지도 상 위도 경도 -> 지도로 쓸 때 좋을듯듯
                "lat": "35.750043", // 
                "lng": "139.461338" // 
            },
            "vacantRoomsInfo": [
                {
                    "buildingId": 1575, // 아이디 
                    "roomId": 171656, // 방 아아디 
                    // -> 상세 부분 페이지 https://www.citymobile.co.jp/catalog/1390/171654 에 들어가는듯 
                    "name": "12-406",
                    "floor": 4, // 층
                    "story": 13,  // 이 건물의 최대 층수
                    "rent": 83300, // 야칭 엔
                    "managementFee": 4250, // 관리비 엔
                    "floorPlan": "1DK", // 방 크기
                    "size": 39, // 방 면적 제곱미터터
                    "depositFee": 2, // 시키킹 x개월이라는 뜻
                    "keyMoney": 0, // 모름
                    "photos": [],
                    "prefecture": "東京都",
                    "ward": "東村山市",
                    "address": "美住町1-4-1",
                    "updatedAt": "2026年05月17日 10:49:43"
                }
            ]
        }
    ]

```

