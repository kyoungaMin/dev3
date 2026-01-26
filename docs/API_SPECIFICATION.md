# 밥이약이다 (babiyagida) Backend API 명세서

## 1. 개요

| 항목 | 내용 |
|------|------|
| **서비스명** | 밥이약이다 (babiyagida) |
| **Production URL** | `https://babiyagida.com/api` |
| **Base URL** | `/api` |
| **프로토콜** | HTTPS |
| **인증** | Supabase Auth (JWT Bearer Token) |
| **응답 형식** | JSON |
| **문자 인코딩** | UTF-8 |
| **캐시** | Redis (Upstash) |
| **비동기 처리** | Redis Queue + Fly.io Worker |

### 1.1 시스템 아키텍처

```
[Frontend] → [Next.js API] → [Redis Cache] → 캐시 히트 시 즉시 반환
                  ↓ 캐시 미스
            [Redis Queue]
                  ↓
            [Worker (Fly.io)]
                  ├─ Cheap Model (Haiku)
                  ├─ RAG (pgvector)
                  └─ Expensive Model (Sonnet, 선별적)
                  ↓
            [PostgreSQL] → [Redis Cache 갱신]
```

### 1.2 처리 모드

| 모드 | 조건 | 응답 시간 | 설명 |
|------|------|----------|------|
| **동기** | 캐시 히트 | ~50ms | 캐시된 결과 즉시 반환 |
| **비동기** | 캐시 미스 | 2-10초 | job_id 반환 후 폴링/SSE |

---

## 2. 공통 규격

### 2.1 응답 형식

#### 성공 응답
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

#### 에러 응답
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "처방 정보를 찾을 수 없습니다."
  }
}
```

### 2.2 에러 코드

| HTTP Status | Code | 설명 |
|-------------|------|------|
| 400 | `BAD_REQUEST` | 잘못된 요청 파라미터 |
| 401 | `UNAUTHORIZED` | 인증 필요 |
| 403 | `FORBIDDEN` | 권한 없음 |
| 404 | `NOT_FOUND` | 리소스 없음 |
| 429 | `RATE_LIMIT_EXCEEDED` | 요청 제한 초과 |
| 500 | `INTERNAL_ERROR` | 서버 내부 오류 |

### 2.3 페이지네이션

```
?page=1&limit=20
```

| 파라미터 | 타입 | 기본값 | 설명 |
|----------|------|--------|------|
| `page` | number | 1 | 페이지 번호 |
| `limit` | number | 20 | 페이지당 항목 수 (최대 100) |

---

## 3. 검색 API

### 3.1 키워드 검색

증상 키워드로 처방을 검색합니다.

```
GET /api/search
```

#### Request

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `q` | string | ✓ | 검색 키워드 (증상) |
| `category` | string | - | 증상군 필터 |
| `difficulty` | string | - | 난이도 필터 (easy/medium/hard) |
| `page` | number | - | 페이지 번호 |
| `limit` | number | - | 결과 수 |

#### Response

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "rep_code": "DGB001",
        "prescription_modern": "감기에 좋은 생강차",
        "modern_disease": "감기, 오한",
        "indication": "몸이 으슬으슬하고 콧물이 날 때",
        "main_ingredients": ["생강", "대추", "꿀"],
        "difficulty": "easy",
        "score": 0.95
      }
    ],
    "query": "감기",
    "total": 15
  },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 15
  }
}
```

---

### 3.2 AI 시맨틱 검색

자연어 증상을 분석하여 최적의 처방을 추천합니다.
**캐시 미스 시 비동기 처리됩니다.**

```
POST /api/search/ai
```

#### Request Body

```json
{
  "query": "요즘 눈이 침침하고 머리가 자주 아파요",
  "limit": 5,
  "async": true
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| `query` | string | ✓ | 자연어 증상 설명 |
| `limit` | number | - | 결과 수 (기본 5, 최대 10) |
| `async` | boolean | - | 비동기 처리 여부 (기본 true) |

#### Response (캐시 히트 - 동기)

```json
{
  "success": true,
  "data": {
    "cached": true,
    "analysis": {
      "extracted_symptoms": ["눈 피로", "두통"],
      "confidence": 0.87,
      "model_used": "haiku"
    },
    "results": [
      {
        "rep_code": "DGB042",
        "prescription_modern": "결명자차",
        "modern_disease": "눈 피로, 두통",
        "indication": "눈이 침침하고 머리가 무거울 때",
        "similarity_score": 0.92,
        "reasoning": "결명자는 눈을 밝게 하고 두통을 완화하는 효능이 있습니다."
      }
    ],
    "disclaimer": "본 정보는 의료적 조언이 아닙니다. 증상이 지속되면 전문의와 상담하세요."
  }
}
```

#### Response (캐시 미스 - 비동기)

```json
{
  "success": true,
  "data": {
    "async": true,
    "job_id": "job_abc123xyz",
    "status": "queued",
    "estimated_time": 3,
    "poll_url": "/api/jobs/job_abc123xyz",
    "sse_url": "/api/jobs/job_abc123xyz/stream"
  }
}
```

---

### 3.3 검색어 자동완성

```
GET /api/search/autocomplete
```

#### Request

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `q` | string | ✓ | 검색어 prefix |
| `limit` | number | - | 결과 수 (기본 10) |

#### Response

```json
{
  "success": true,
  "data": {
    "suggestions": [
      { "text": "감기", "count": 1250 },
      { "text": "감기몸살", "count": 890 },
      { "text": "감기 두통", "count": 450 }
    ]
  }
}
```

---

## 4. 처방 API

### 4.1 처방 목록 조회

```
GET /api/prescriptions
```

#### Request

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `category` | string | - | 증상군 카테고리 |
| `sort` | string | - | 정렬 기준 (popular/recent/name) |
| `page` | number | - | 페이지 번호 |
| `limit` | number | - | 결과 수 |

#### Response

```json
{
  "success": true,
  "data": {
    "prescriptions": [
      {
        "rep_code": "DGB001",
        "prescription_modern": "생강차",
        "modern_disease": "감기, 오한",
        "indication": "몸이 차고 소화가 안 될 때",
        "thumbnail": "/images/prescriptions/dgb001.jpg"
      }
    ]
  },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}
```

---

### 4.2 처방 상세 조회

```
GET /api/prescriptions/{rep_code}
```

#### Path Parameters

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `rep_code` | string | 처방 고유 코드 |

#### Response

```json
{
  "success": true,
  "data": {
    "rep_code": "DGB001",
    "prescription_modern": "생강차",
    "modern_disease": "감기, 오한, 소화불량",
    "indication": "몸이 차고 소화가 안 되며, 감기 기운이 있을 때",
    "disease_content": "동의보감에 이르기를, 생강은 성질이 따뜻하여 위장을 덥히고 한기를 물리친다...",
    "ingredients": [
      { "name": "생강", "amount": "30g", "unit": "g", "is_main": true },
      { "name": "대추", "amount": "5개", "unit": "개", "is_main": false },
      { "name": "꿀", "amount": "1큰술", "unit": "큰술", "is_main": false }
    ],
    "preparation": "1. 생강을 얇게 저며 썬다.\n2. 물 500ml에 생강과 대추를 넣고 20분간 끓인다.\n3. 불을 끄고 꿀을 넣어 잘 섞는다.",
    "dosage": "하루 2~3회, 식후 따뜻하게 복용",
    "difficulty": "easy",
    "cooking_time": 30,
    "caution": "위산과다 증상이 있는 경우 주의",
    "created_at": "2026-01-15T10:00:00Z"
  }
}
```

---

### 4.3 인기 처방 조회

```
GET /api/prescriptions/popular
```

#### Request

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `limit` | number | - | 결과 수 (기본 10, 최대 20) |
| `period` | string | - | 기간 (week/month/all) |

#### Response

```json
{
  "success": true,
  "data": {
    "prescriptions": [
      {
        "rep_code": "DGB001",
        "prescription_modern": "생강차",
        "modern_disease": "감기, 오한",
        "view_count": 12500,
        "rank": 1
      }
    ]
  }
}
```

---

### 4.4 유사 처방 조회

```
GET /api/prescriptions/{rep_code}/similar
```

#### Path Parameters

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `rep_code` | string | 처방 고유 코드 |

#### Request

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `limit` | number | - | 결과 수 (기본 5) |

#### Response

```json
{
  "success": true,
  "data": {
    "similar": [
      {
        "rep_code": "DGB015",
        "prescription_modern": "대추차",
        "modern_disease": "피로, 불면",
        "similarity_reason": "비슷한 증상군, 공통 재료 사용"
      }
    ]
  }
}
```

---

## 5. 외부 연동 API

### 5.1 YouTube 영상 검색

처방과 관련된 레시피 영상을 검색합니다.

```
GET /api/youtube
```

#### Request

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `q` | string | ✓ | 검색 키워드 (처방명) |
| `rep_code` | string | - | 처방 코드 (캐시 활용) |
| `limit` | number | - | 결과 수 (기본 5, 최대 10) |

#### Response

```json
{
  "success": true,
  "data": {
    "videos": [
      {
        "video_id": "abc123xyz",
        "title": "감기에 좋은 생강차 만들기",
        "channel": "건강요리TV",
        "thumbnail": "https://i.ytimg.com/vi/abc123xyz/mqdefault.jpg",
        "duration": "PT5M30S",
        "view_count": 125000,
        "published_at": "2025-12-01T10:00:00Z",
        "url": "https://www.youtube.com/watch?v=abc123xyz"
      }
    ],
    "cached": true,
    "cache_expires_at": "2026-01-24T10:00:00Z"
  }
}
```

---

### 5.2 커머스 링크 검색

재료 구매 링크를 검색합니다.

```
GET /api/commerce
```

#### Request

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `q` | string | ✓ | 재료명 |
| `provider` | string | - | 쇼핑몰 (naver/coupang/all) |
| `limit` | number | - | 결과 수 (기본 5) |

#### Response

```json
{
  "success": true,
  "data": {
    "products": [
      {
        "provider": "naver",
        "title": "국내산 생강 1kg",
        "price": 12900,
        "original_price": 15000,
        "discount_rate": 14,
        "image": "https://shopping-phinf.pstatic.net/...",
        "url": "https://search.shopping.naver.com/...",
        "mall_name": "농부마켓",
        "is_affiliate": true
      }
    ],
    "affiliate_notice": "이 링크를 통해 구매 시 소정의 수수료를 받을 수 있습니다."
  }
}
```

---

## 6. 추천 API

### 6.1 추천 카테고리 조회

홈 화면에 표시할 추천 증상 카테고리를 조회합니다.

```
GET /api/recommendations/categories
```

#### Response

```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "cold",
        "name": "감기/호흡기",
        "icon": "🤧",
        "description": "감기, 기침, 인후통 등",
        "prescription_count": 25
      },
      {
        "id": "digestion",
        "name": "소화/위장",
        "icon": "🫃",
        "description": "소화불량, 위염, 변비 등",
        "prescription_count": 32
      },
      {
        "id": "fatigue",
        "name": "피로/스트레스",
        "icon": "😴",
        "description": "만성피로, 불면, 스트레스 등",
        "prescription_count": 28
      }
    ]
  }
}
```

---

### 6.2 개인화 추천 (Phase 3)

사용자의 검색 이력 기반 개인화 추천을 제공합니다.

```
GET /api/recommendations/personalized
```

#### Headers

```
Authorization: Bearer {access_token}
```

#### Response

```json
{
  "success": true,
  "data": {
    "based_on": "recent_searches",
    "recommendations": [
      {
        "rep_code": "DGB042",
        "prescription_modern": "결명자차",
        "reason": "최근 '눈 피로' 관련 검색 이력 기반"
      }
    ]
  }
}
```

---

## 7. 작업(Jobs) API

비동기 AI 처리 작업의 상태를 조회하고 결과를 받습니다.

### 7.1 작업 상태 조회 (Polling)

```
GET /api/jobs/{job_id}
```

#### Path Parameters

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `job_id` | string | 작업 고유 ID |

#### Response (처리 중)

```json
{
  "success": true,
  "data": {
    "job_id": "job_abc123xyz",
    "status": "processing",
    "progress": {
      "step": "rag_search",
      "steps_completed": 1,
      "total_steps": 3
    },
    "created_at": "2026-01-23T10:00:00Z"
  }
}
```

#### Response (완료)

```json
{
  "success": true,
  "data": {
    "job_id": "job_abc123xyz",
    "status": "completed",
    "result": {
      "analysis": {
        "extracted_symptoms": ["눈 피로", "두통"],
        "confidence": 0.87,
        "model_used": "haiku"
      },
      "results": [
        {
          "rep_code": "DGB042",
          "prescription_modern": "결명자차",
          "similarity_score": 0.92
        }
      ]
    },
    "processing_time_ms": 2340,
    "models_used": ["haiku", "rag"],
    "created_at": "2026-01-23T10:00:00Z",
    "completed_at": "2026-01-23T10:00:02Z"
  }
}
```

#### 작업 상태 코드

| Status | 설명 |
|--------|------|
| `queued` | 대기열에서 대기 중 |
| `processing` | Worker에서 처리 중 |
| `completed` | 처리 완료 |
| `failed` | 처리 실패 |

---

### 7.2 작업 결과 스트리밍 (SSE)

실시간으로 작업 진행 상황과 결과를 받습니다.

```
GET /api/jobs/{job_id}/stream
```

#### Response (Server-Sent Events)

```
event: progress
data: {"step": "keyword_extraction", "message": "키워드 추출 중..."}

event: progress
data: {"step": "rag_search", "message": "유사 처방 검색 중..."}

event: complete
data: {"result": {...}, "processing_time_ms": 2340}
```

---

### 7.3 작업 취소

```
DELETE /api/jobs/{job_id}
```

#### Response

```json
{
  "success": true,
  "data": {
    "job_id": "job_abc123xyz",
    "status": "cancelled"
  }
}
```

---

## 8. 로그/분석 API

### 8.1 검색 로그 기록

```
POST /api/logs/search
```

#### Request Body

```json
{
  "query": "감기",
  "matched_codes": ["DGB001", "DGB015"],
  "result_count": 15,
  "search_type": "keyword"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "log_id": "log_abc123"
  }
}
```

---

## 9. 헬스체크

### 9.1 서버 상태 확인

```
GET /api/health
```

#### Response

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2026-01-23T10:00:00Z",
    "services": {
      "database": "connected",
      "redis": {
        "cache": "connected",
        "queue": "connected"
      },
      "worker": {
        "status": "running",
        "queue_length": 3,
        "active_jobs": 1
      },
      "external_apis": {
        "youtube": "available",
        "commerce": "available"
      }
    },
    "cache_stats": {
      "hit_rate": 0.85,
      "total_keys": 1250
    }
  }
}
```

---

## 10. Rate Limiting

Redis 기반 IP별 요청 제한을 적용합니다.

| 엔드포인트 | 제한 | 기준 | 캐시 키 패턴 |
|------------|------|------|-------------|
| `/api/search/*` | 60 req/min | IP | `rate:search:{ip}` |
| `/api/search/ai` | 10 req/min | IP | `rate:ai:{ip}` |
| `/api/jobs/*` | 100 req/min | IP | `rate:jobs:{ip}` |
| `/api/youtube` | 30 req/min | IP | `rate:youtube:{ip}` |
| `/api/commerce` | 30 req/min | IP | `rate:commerce:{ip}` |
| 기타 | 100 req/min | IP | `rate:default:{ip}` |

Rate limit 초과 시 `429 Too Many Requests` 응답과 함께 `Retry-After` 헤더가 반환됩니다.

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "요청 제한을 초과했습니다.",
    "retry_after": 45
  }
}
```

---

## 11. 변경 이력

| 버전 | 날짜 | 변경 내용 |
|------|------|----------|
| 1.1.0 | 2026-01-23 | Redis 캐시/큐, Worker 아키텍처, Jobs API 추가 |
| 1.0.0 | 2026-01-23 | 최초 작성 |
