# 밥이약이다 (babiyagida) 데이터베이스 설계서

## 1. 개요

### 1.1 설계 원칙
- **비용 최적화:** 외부 API 호출 최소화, 캐시 테이블 활용
- **쿼리 성능:** 적절한 인덱스, Materialized View 활용
- **확장성:** 마스터-상세 분리, 정규화된 구조
- **분석 지원:** 검색 로그, 통계 테이블 분리

### 1.2 현재 테이블 구조

```
[현재 Supabase 테이블]
├── traditional_foods    # 메인 데이터 (처방/질병/음식 통합)
├── foods_master         # 음식 마스터
├── disease_master       # 질병 마스터
└── prescription_master  # 처방 마스터
```

---

## 2. 최적화된 테이블 설계

### 2.1 기존 테이블 유지 + 인덱스 추가

#### traditional_foods (기존 유지)
```sql
-- 기존 인덱스
CREATE INDEX idx_tf_rep_code ON traditional_foods(rep_code);
CREATE INDEX idx_tf_trad_code ON traditional_foods(trad_code);
CREATE INDEX idx_tf_disease ON traditional_foods(disease);

-- 추가 필요: Full-Text Search 인덱스 (검색 성능 최적화)
CREATE INDEX idx_tf_modern_disease_fts ON traditional_foods 
USING gin(to_tsvector('simple', modern_disease));

CREATE INDEX idx_tf_indication_fts ON traditional_foods 
USING gin(to_tsvector('simple', indication));

CREATE INDEX idx_tf_prescription_modern_fts ON traditional_foods 
USING gin(to_tsvector('simple', prescription_modern));

-- 복합 인덱스 (자주 함께 조회되는 컬럼)
CREATE INDEX idx_tf_search_combo ON traditional_foods(modern_disease, indication, food_type);
```

---

### 2.2 신규 테이블 설계

#### 2.2.1 categories (증상 카테고리)
홈 화면 추천 카테고리용. 집계 쿼리 대신 미리 계산된 값 사용.

```sql
CREATE TABLE categories (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,        -- 'cold', 'digestion', 'fatigue'
  name VARCHAR(100) NOT NULL,              -- '감기/호흡기'
  name_en VARCHAR(100),                    -- 'Cold/Respiratory'
  icon VARCHAR(10),                        -- '🤧'
  description TEXT,                        -- '감기, 기침, 인후통 등'
  keywords TEXT[],                         -- 검색 매칭용 키워드 배열
  prescription_count INT DEFAULT 0,        -- 해당 카테고리 처방 수 (캐시)
  sort_order INT DEFAULT 0,                -- 정렬 순서
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_categories_active ON categories(is_active, sort_order);
```

#### 2.2.2 food_categories (음식-카테고리 매핑)
```sql
CREATE TABLE food_categories (
  id BIGSERIAL PRIMARY KEY,
  food_id BIGINT REFERENCES traditional_foods(id) ON DELETE CASCADE,
  category_id BIGINT REFERENCES categories(id) ON DELETE CASCADE,
  relevance_score FLOAT DEFAULT 1.0,       -- 관련도 점수 (정렬용)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(food_id, category_id)
);

CREATE INDEX idx_fc_category ON food_categories(category_id);
CREATE INDEX idx_fc_food ON food_categories(food_id);
```

---

#### 2.2.3 embeddings (벡터 임베딩 - RAG용)
pgvector 확장 필요. 시맨틱 검색 성능 최적화.

```sql
-- pgvector 확장 활성화 (Supabase에서 설정)
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE embeddings (
  id BIGSERIAL PRIMARY KEY,
  food_id BIGINT REFERENCES traditional_foods(id) ON DELETE CASCADE,
  content_type VARCHAR(50) NOT NULL,       -- 'modern_disease', 'indication', 'full'
  content_hash VARCHAR(64) NOT NULL,       -- 원본 텍스트 해시 (변경 감지용)
  embedding vector(1536),                  -- OpenAI text-embedding-3-small
  model VARCHAR(50) DEFAULT 'text-embedding-3-small',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(food_id, content_type)
);

-- IVFFlat 인덱스 (대량 데이터 검색 최적화)
CREATE INDEX idx_embeddings_vector ON embeddings 
USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

CREATE INDEX idx_embeddings_food ON embeddings(food_id);
```

---

#### 2.2.4 search_logs (검색 로그)
검색 분석, 인기 검색어, 개인화 추천용.

```sql
CREATE TABLE search_logs (
  id BIGSERIAL PRIMARY KEY,
  session_id VARCHAR(64),                  -- 익명 세션 ID
  user_id UUID REFERENCES auth.users(id),  -- 로그인 사용자 (nullable)
  query TEXT NOT NULL,                     -- 검색어
  query_type VARCHAR(20) DEFAULT 'keyword', -- 'keyword', 'ai', 'autocomplete'
  matched_codes TEXT[],                    -- 매칭된 rep_code 배열
  result_count INT DEFAULT 0,
  response_time_ms INT,                    -- 응답 시간
  cache_hit BOOLEAN DEFAULT false,         -- 캐시 히트 여부
  model_used VARCHAR(50),                  -- 사용된 AI 모델
  client_ip INET,                          -- IP (Rate Limit 분석용)
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 파티셔닝 고려 (월별)
CREATE INDEX idx_search_logs_created ON search_logs(created_at DESC);
CREATE INDEX idx_search_logs_query ON search_logs(query);
CREATE INDEX idx_search_logs_session ON search_logs(session_id);
CREATE INDEX idx_search_logs_user ON search_logs(user_id) WHERE user_id IS NOT NULL;
```

---

#### 2.2.5 youtube_cache (YouTube 결과 캐시)
외부 API 호출 최소화. DB 레벨 캐시.

```sql
CREATE TABLE youtube_cache (
  id BIGSERIAL PRIMARY KEY,
  query_hash VARCHAR(64) UNIQUE NOT NULL,  -- 쿼리 해시 (캐시 키)
  query TEXT NOT NULL,                     -- 원본 쿼리
  rep_code VARCHAR(50),                    -- 관련 처방 코드
  results JSONB NOT NULL,                  -- YouTube API 응답 (videos 배열)
  result_count INT DEFAULT 0,
  api_quota_used INT DEFAULT 0,            -- API 쿼터 사용량 추적
  expires_at TIMESTAMPTZ NOT NULL,         -- 만료 시간 (6시간)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_youtube_cache_hash ON youtube_cache(query_hash);
CREATE INDEX idx_youtube_cache_rep ON youtube_cache(rep_code);
CREATE INDEX idx_youtube_cache_expires ON youtube_cache(expires_at);

-- 만료된 캐시 자동 삭제 (pg_cron 또는 애플리케이션에서 처리)
```

---

#### 2.2.6 commerce_cache (커머스 결과 캐시)
```sql
CREATE TABLE commerce_cache (
  id BIGSERIAL PRIMARY KEY,
  query_hash VARCHAR(64) UNIQUE NOT NULL,
  query TEXT NOT NULL,                     -- 재료명
  provider VARCHAR(20) NOT NULL,           -- 'naver', 'coupang', 'all'
  results JSONB NOT NULL,                  -- 상품 목록
  result_count INT DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,         -- 만료 시간 (1시간)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_commerce_cache_hash ON commerce_cache(query_hash);
CREATE INDEX idx_commerce_cache_expires ON commerce_cache(expires_at);
```

---

#### 2.2.7 ai_jobs (AI 작업 추적)
비동기 AI 작업 상태 관리 및 비용 추적.

```sql
CREATE TABLE ai_jobs (
  id BIGSERIAL PRIMARY KEY,
  job_id VARCHAR(64) UNIQUE NOT NULL,      -- 외부 노출용 ID
  status VARCHAR(20) DEFAULT 'queued',     -- 'queued', 'processing', 'completed', 'failed', 'cancelled'
  job_type VARCHAR(50) NOT NULL,           -- 'search_ai', 'embedding', 'analysis'
  input JSONB NOT NULL,                    -- 입력 데이터
  result JSONB,                            -- 결과 데이터
  error_message TEXT,                      -- 에러 메시지
  models_used TEXT[],                      -- 사용된 모델 배열
  tokens_used JSONB,                       -- 모델별 토큰 사용량
  processing_time_ms INT,
  retry_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_ai_jobs_job_id ON ai_jobs(job_id);
CREATE INDEX idx_ai_jobs_status ON ai_jobs(status);
CREATE INDEX idx_ai_jobs_created ON ai_jobs(created_at DESC);
```

---

#### 2.2.8 popular_foods (인기 처방 집계)
실시간 집계 대신 주기적으로 갱신되는 Materialized View.

```sql
CREATE MATERIALIZED VIEW popular_foods AS
SELECT 
  tf.id,
  tf.rep_code,
  tf.rep_name,
  tf.prescription_modern,
  tf.modern_disease,
  COALESCE(sl.search_count, 0) AS search_count,
  COALESCE(sl.last_searched_at, tf.created_at) AS last_activity
FROM traditional_foods tf
LEFT JOIN (
  SELECT 
    unnest(matched_codes) AS rep_code,
    COUNT(*) AS search_count,
    MAX(created_at) AS last_searched_at
  FROM search_logs
  WHERE created_at > NOW() - INTERVAL '30 days'
  GROUP BY unnest(matched_codes)
) sl ON tf.rep_code = sl.rep_code
ORDER BY search_count DESC
LIMIT 100;

CREATE UNIQUE INDEX idx_popular_foods_id ON popular_foods(id);
CREATE INDEX idx_popular_foods_rank ON popular_foods(search_count DESC);

-- 주기적 갱신 (pg_cron 또는 애플리케이션에서)
-- REFRESH MATERIALIZED VIEW CONCURRENTLY popular_foods;
```

---

#### 2.2.9 user_preferences (사용자 설정 - Phase 3)
개인화 추천용.

```sql
CREATE TABLE user_preferences (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_categories TEXT[],             -- 선호 카테고리
  excluded_ingredients TEXT[],             -- 제외 재료 (알레르기 등)
  health_conditions JSONB,                 -- 건강 상태 정보
  notification_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE INDEX idx_user_pref_user ON user_preferences(user_id);
```

---

#### 2.2.10 affiliate_clicks (제휴 마케팅 추적)
수익화 분석용.

```sql
CREATE TABLE affiliate_clicks (
  id BIGSERIAL PRIMARY KEY,
  session_id VARCHAR(64),
  user_id UUID REFERENCES auth.users(id),
  food_id BIGINT REFERENCES traditional_foods(id),
  ingredient_name TEXT,                    -- 클릭한 재료명
  provider VARCHAR(20) NOT NULL,           -- 'naver', 'coupang'
  product_url TEXT NOT NULL,
  referrer TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_affiliate_created ON affiliate_clicks(created_at DESC);
CREATE INDEX idx_affiliate_food ON affiliate_clicks(food_id);
CREATE INDEX idx_affiliate_provider ON affiliate_clicks(provider);
```

---

## 3. RLS (Row Level Security) 정책

```sql
-- search_logs: 사용자 본인 데이터만 조회 가능
ALTER TABLE search_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own logs" ON search_logs
  FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Service can insert logs" ON search_logs
  FOR INSERT WITH CHECK (true);

-- user_preferences: 본인 데이터만 접근
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own preferences" ON user_preferences
  USING (auth.uid() = user_id);

-- 읽기 전용 테이블들 (public 접근)
-- categories, traditional_foods 등은 anon key로 읽기 가능
```

---

## 4. 비용 최적화 전략

### 4.1 캐시 계층 구조

```
[요청] 
  ↓
[1. Redis Cache] ← TTL 기반, 가장 빠름
  ↓ Miss
[2. DB Cache Table] ← youtube_cache, commerce_cache
  ↓ Miss
[3. 외부 API 호출] → 결과를 1, 2에 저장
```

### 4.2 테이블별 캐시 TTL

| 테이블 | TTL | 이유 |
|--------|-----|------|
| youtube_cache | 6시간 | YouTube 결과 변동 빈도 낮음 |
| commerce_cache | 1시간 | 가격/재고 변동 가능 |
| popular_foods | 1시간 | Materialized View 갱신 주기 |
| embeddings | 영구 | 텍스트 변경 시에만 갱신 |

### 4.3 인덱스 전략

| 용도 | 인덱스 유형 | 대상 |
|------|------------|------|
| 키워드 검색 | GIN (FTS) | modern_disease, indication |
| 시맨틱 검색 | IVFFlat | embeddings.embedding |
| 정렬/필터 | B-tree | created_at, sort_order |
| 캐시 조회 | B-tree | query_hash, expires_at |

### 4.4 API 호출 최소화

1. **YouTube API**: 하루 10,000 쿼터 제한
   - DB 캐시 (youtube_cache) 6시간 TTL
   - Redis 캐시 추가 적용
   - 동일 rep_code 요청 시 캐시 우선

2. **커머스 API**: Rate Limit 존재
   - DB 캐시 (commerce_cache) 1시간 TTL
   - 인기 재료는 사전 캐싱

3. **AI API**: 비용 최적화
   - 검색 결과 캐시 (search_logs.cache_hit 추적)
   - Haiku 우선, Sonnet 선별적 사용
   - ai_jobs.tokens_used로 비용 모니터링

---

## 5. 마이그레이션 체크리스트

### Phase 1: 기존 테이블 최적화
- [ ] traditional_foods에 FTS 인덱스 추가
- [ ] pgvector 확장 활성화
- [ ] categories 테이블 생성 및 초기 데이터 입력

### Phase 2: 캐시/로그 테이블
- [ ] search_logs 테이블 생성
- [ ] youtube_cache 테이블 생성
- [ ] commerce_cache 테이블 생성

### Phase 3: AI/벡터 검색
- [ ] embeddings 테이블 생성
- [ ] 기존 데이터 임베딩 생성 (배치 작업)
- [ ] ai_jobs 테이블 생성

### Phase 4: 분석/개인화
- [ ] popular_foods Materialized View 생성
- [ ] user_preferences 테이블 생성
- [ ] affiliate_clicks 테이블 생성
- [ ] RLS 정책 적용

---

## 6. 변경 이력

| 버전 | 날짜 | 변경 내용 |
|------|------|----------|
| 1.0.0 | 2026-01-23 | 최초 작성 |
