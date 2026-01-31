# babiyagida Database ERD

## 1. 전체 구조 개요 (수정)

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              babiyagida Database                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                         Core Data (동의보감)                             │   │
│  │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐       │   │
│  │  │  foods_master    │  │ disease_master   │  │prescription_master│      │   │
│  │  │  (음식 마스터)    │  │  (질병 마스터)    │  │  (처방 마스터)    │       │   │
│  │  └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘       │   │
│  │           │                     │                     │                  │   │
│  │           └─────────────────────┼─────────────────────┘                  │   │
│  │                                 ▼                                        │   │
│  │                    ┌────────────────────────┐                            │   │
│  │                    │   traditional_foods    │                            │   │
│  │                    │   (메인 데이터 32만건)   │                           │   │
│  │                    └────────────┬───────────┘                            │   │
│  └─────────────────────────────────┼────────────────────────────────────────┘   │
│                                    │                                            │
│  ┌─────────────────────────────────┼────────────────────────────────────────┐   │
│  │                   Search & AI   │                                        │   │
│  │           ┌─────────────────────┼─────────────────────┐                  │   │
│  │           ▼                     ▼                     ▼                  │   │
│  │  ┌──────────────┐    ┌──────────────────┐    ┌──────────────┐            │   │
│  │  │  embeddings  │    │   search_logs    │    │   ai_jobs    │            │   │
│  │  │  (벡터 캐시)  │    │   (검색 로그)     │    │  (AI 작업)   │            │   │
│  │  └──────────────┘    └──────────────────┘    └──────────────┘            │   │
│  │           │                                                              │   │
│  │  ┌────────┴────────┐                                                     │   │
│  │  │embedding_mappings│                                                    │   │
│  │  │  (임베딩 매핑)   │                                                     │   │
│  │  └─────────────────┘                                                     │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │                            Cache Layer                                   │   │
│  │  ┌──────────────┐    ┌──────────────────┐                                │   │
│  │  │youtube_cache │    │ commerce_cache   │                                │   │
│  │  │ (6시간 TTL)  │    │  (1시간 TTL)     │                                │   │
│  │  └──────────────┘    └──────────────────┘                                │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │                            User Domain                                   │   │
│  │               ┌─────────────────────────────────┐                        │   │
│  │               │         auth.users              │                        │   │
│  │               │     (Supabase Auth)             │                        │   │
│  │               └───────────────┬─────────────────┘                        │   │
│  │    ┌──────────┬───────────┬───┴───┬───────────┬──────────┐               │   │
│  │    ▼          ▼           ▼       ▼           ▼          ▼               │   │
│  │ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐        │   │
│  │ │profiles│ │bookmarks│ │request │ │ quota  │ │ daily  │ │ prefs  │       │   │
│  │ │        │ │        │ │ dedupe │ │monthly │ │ stats  │ │        │        │   │
│  │ └────────┘ └────────┘ └────────┘ └────────┘ └────────┘ └────────┘        │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │                         Analytics & Marketing                            │   │
│  │  ┌──────────────┐    ┌──────────────────┐    ┌──────────────┐            │   │
│  │  │  categories  │    │  food_categories │    │affiliate_clicks│          │   │
│  │  │  (카테고리)   │    │    (매핑)        │    │ (제휴 클릭)   │            │   │
│  │  └──────────────┘    └──────────────────┘    └──────────────┘            │   │
│  │                                                                          │   │
│  │  ┌──────────────────────────────────────┐                                │   │
│  │  │  popular_foods (Materialized View)   │                                │   │
│  │  └──────────────────────────────────────┘                                │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Mermaid ERD

```mermaid
erDiagram
    %% ========================================
    %% Core Data (동의보감)
    %% ========================================
    
    traditional_foods {
        bigserial id PK
        text rep_code
        text rep_name
        text trad_code
        text trad_name
        text disease
        text modern_disease
        text prescription
        text prescription_modern
        text indication
        text food_type
        text ingredients
        text preparation
        text dosage
        timestamptz created_at
    }
    
    foods_master {
        bigserial id PK
        text rep_code UK
        text rep_name
        timestamptz created_at
    }
    
    disease_master {
        bigserial id PK
        text disease UK
        text disease_read
        text disease_alias
        text modern_disease
        timestamptz created_at
    }
    
    prescription_master {
        bigserial id PK
        text prescription UK
        text prescription_read
        text prescription_modern
        text prescription_alias
        timestamptz created_at
    }
    
    %% ========================================
    %% Search & AI
    %% ========================================
    
    embeddings {
        bigserial id PK
        varchar source_table
        bigint source_id
        varchar content_type
        text content
        varchar content_hash
        vector embedding
        varchar model
        int tokens_used
        timestamptz created_at
    }
    
    embedding_mappings {
        bigserial id PK
        varchar source_table
        bigint source_id
        bigint embedding_id FK
        varchar content_type
        timestamptz created_at
    }
    
    search_logs {
        bigserial id PK
        varchar session_id
        uuid user_id FK
        text query
        varchar query_type
        text[] matched_codes
        int result_count
        int response_time_ms
        boolean cache_hit
        timestamptz created_at
    }
    
    ai_jobs {
        bigserial id PK
        varchar job_id UK
        varchar status
        varchar job_type
        jsonb input
        jsonb result
        text[] models_used
        jsonb tokens_used
        int processing_time_ms
        timestamptz created_at
    }
    
    %% ========================================
    %% Cache Layer
    %% ========================================
    
    youtube_cache {
        bigserial id PK
        varchar query_hash UK
        text query
        varchar rep_code
        jsonb results
        timestamptz expires_at
        timestamptz created_at
    }
    
    commerce_cache {
        bigserial id PK
        varchar query_hash UK
        text query
        varchar provider
        jsonb results
        timestamptz expires_at
        timestamptz created_at
    }
    
    %% ========================================
    %% User Domain
    %% ========================================
    
    auth_users {
        uuid id PK
        text email
        timestamptz created_at
    }
    
    user_profiles {
        uuid user_id PK,FK
        text display_name
        text locale
        text timezone
        timestamptz created_at
    }
    
    user_bookmarks {
        bigserial id PK
        uuid user_id FK
        text target_type
        bigint target_id
        text target_text
        text note
        timestamptz created_at
    }
    
    user_request_dedupe {
        bigserial id PK
        uuid user_id FK
        text request_type
        varchar request_hash
        jsonb result
        timestamptz expires_at
        timestamptz created_at
    }
    
    user_quota_monthly {
        uuid user_id PK,FK
        char month_yyyymm PK
        int ai_requests_limit
        int ai_requests_used
        int ext_api_limit
        int ext_api_used
    }
    
    user_daily_stats {
        uuid user_id PK,FK
        date ymd PK
        int searches
        int ai_searches
        int cache_hits
        int bookmarks_added
    }
    
    user_preferences {
        bigserial id PK
        uuid user_id FK,UK
        text[] preferred_categories
        text[] excluded_ingredients
        jsonb health_conditions
        smallint ai_personalization_level
        boolean save_search_history
    }
    
    %% ========================================
    %% Analytics & Marketing
    %% ========================================
    
    categories {
        bigserial id PK
        varchar code UK
        varchar name
        varchar icon
        text[] keywords
        int prescription_count
        int sort_order
        boolean is_active
    }
    
    food_categories {
        bigserial id PK
        bigint food_id FK
        bigint category_id FK
        float relevance_score
    }
    
    affiliate_clicks {
        bigserial id PK
        varchar session_id
        uuid user_id FK
        bigint food_id FK
        text ingredient_name
        varchar provider
        text product_url
        timestamptz created_at
    }
    
    %% ========================================
    %% Relationships
    %% ========================================
    
    %% Core Data Relations
    foods_master ||--o{ traditional_foods : "rep_code"
    disease_master ||--o{ traditional_foods : "disease"
    prescription_master ||--o{ traditional_foods : "prescription"
    
    %% Embedding Relations
    embeddings ||--o{ embedding_mappings : "embedding_id"
    
    %% User Relations
    auth_users ||--o| user_profiles : "user_id"
    auth_users ||--o{ user_bookmarks : "user_id"
    auth_users ||--o{ user_request_dedupe : "user_id"
    auth_users ||--o{ user_quota_monthly : "user_id"
    auth_users ||--o{ user_daily_stats : "user_id"
    auth_users ||--o| user_preferences : "user_id"
    auth_users ||--o{ search_logs : "user_id"
    auth_users ||--o{ affiliate_clicks : "user_id"
    
    %% Category Relations
    categories ||--o{ food_categories : "category_id"
    traditional_foods ||--o{ food_categories : "food_id"
    traditional_foods ||--o{ affiliate_clicks : "food_id"
```

---

## 3. 테이블 그룹별 요약

### 3.1 Core Data (동의보감 원본)

| 테이블 | 건수 (예상) | 설명 |
|--------|------------|------|
| `traditional_foods` | ~320,000 | 메인 처방/음식 데이터 |
| `foods_master` | ~5,000 | 음식 마스터 |
| `disease_master` | ~2,000 | 질병 마스터 |
| `prescription_master` | ~3,000 | 처방 마스터 |

### 3.2 Search & AI

| 테이블 | 설명 |
|--------|------|
| `embeddings` | 벡터 임베딩 캐시 (content_hash 기반) |
| `embedding_mappings` | source row → embedding 매핑 |
| `search_logs` | 검색 로그 (분석/개인화용) |
| `ai_jobs` | AI 작업 상태 및 비용 추적 |

### 3.3 Cache Layer

| 테이블 | TTL | 설명 |
|--------|-----|------|
| `youtube_cache` | 6시간 | YouTube 검색 결과 캐시 |
| `commerce_cache` | 1시간 | 커머스 검색 결과 캐시 |

### 3.4 User Domain

| 테이블 | 설명 |
|--------|------|
| `user_profiles` | 사용자 프로필 (thin table) |
| `user_bookmarks` | 북마크 저장 |
| `user_request_dedupe` | 요청 중복 제거 캐시 |
| `user_quota_monthly` | 월별 사용량 한도 |
| `user_daily_stats` | 일별 통계 집계 |
| `user_preferences` | 개인화 설정 |

### 3.5 Analytics & Marketing

| 테이블 | 설명 |
|--------|------|
| `categories` | 증상 카테고리 |
| `food_categories` | 음식-카테고리 매핑 |
| `affiliate_clicks` | 제휴 마케팅 클릭 추적 |
| `popular_foods` | 인기 처방 (Materialized View) |

---

## 4. 주요 관계 설명

### 4.1 Core Data Flow

```
[foods_master] ──rep_code──> [traditional_foods] <──disease── [disease_master]
                                      ↑
                             prescription
                                      │
                            [prescription_master]
```

### 4.2 Embedding Cache Flow

```
[traditional_foods]
        │
        ├─ indication ──> [embeddings] (content_hash unique)
        │                      ↑
        ├─ ingredients ─> [embedding_mappings] (source → embedding)
        │
        └─ food_entity ──────────────────────────────────────────>
```

### 4.3 User Flow

```
[auth.users]
     │
     ├──> [user_profiles]      (1:1)
     ├──> [user_preferences]   (1:1)
     ├──> [user_bookmarks]     (1:N)
     ├──> [user_quota_monthly] (1:N, per month)
     ├──> [user_daily_stats]   (1:N, per day)
     └──> [user_request_dedupe](1:N, cache)
```

---

## 5. 인덱스 전략 요약

| 용도 | 인덱스 유형 | 대상 테이블 |
|------|------------|------------|
| 키워드 검색 (FTS) | GIN | traditional_foods |
| 벡터 검색 | HNSW/IVFFlat | embeddings |
| 캐시 조회 | B-tree | youtube_cache, commerce_cache |
| 사용자 조회 | B-tree | user_* 테이블 |
| 만료 체크 | B-tree | expires_at 컬럼 |

---

## 6. RLS (Row Level Security) 요약

| 테이블 | 정책 |
|--------|------|
| `user_profiles` | 본인만 CRUD |
| `user_bookmarks` | 본인만 CRUD |
| `user_preferences` | 본인만 CRUD |
| `user_quota_monthly` | 본인 조회, 서버 쓰기 |
| `user_daily_stats` | 본인 조회, 서버 쓰기 |
| `user_request_dedupe` | 본인 조회, 서버 쓰기 |
| `search_logs` | 본인 조회, 서버 쓰기 |

---

## Change History

| Date | Version | Changes |
|------|---------|---------|
| 2026-01-26 | 1.0.0 | Initial ERD creation |
