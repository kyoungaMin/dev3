# [개발 상세 기획안] 밥이약이다 (babiyagida)

## 1. 프로젝트 개요
- **서비스명:** 밥이약이다
- **영문명:** babiyagida
- **도메인:** babiyagida.com (예정)
- **컨셉:** 식약동원 (食藥同源) - 음식이 곧 약이다
- **핵심 목표:** 동의보감의 전통 지혜를 데이터화하여 현대적인 증상 기반 식치(食治) 솔루션 제공
- **주요 기능:** AI 증상 매칭 검색, 디지털 식치 상세 카드, 유튜브 레시피 연동, 커머스 딥링크

## 2. 기술 스택 (Tech Stack)
- **Frontend:** Next.js 14+ (App Router), Tailwind CSS, TypeScript
- **Backend/BaaS:** Supabase (PostgreSQL, Auth, Storage)
- **Cache/Queue:** Redis (Upstash) - 응답 캐싱 및 작업 큐
- **Worker:** Fly.io - 백그라운드 AI 처리
- **AI/LLM:** 
  - Cheap Model: Claude 3.5 Haiku (빠른 키워드 추출/분류)
  - Expensive Model: Claude 3.5 Sonnet (복잡한 증상 분석, 선별적 사용)
  - RAG: OpenAI Text-embedding-3 + pgvector (시맨틱 검색)
- **Infrastructure:** Vercel (프론트엔드), Fly.io (Worker), GitHub Actions (CI/CD)
- **Crawling:** Ulixee Hero (headless browser for web scraping)
- **External API:** YouTube Data API v3, Naver/Coupang Search API

## 2.1 시스템 아키텍처

```
[Frontend (Next.js)]
       ↓
[Next.js API Routes] ← Rate Limit / Supabase Auth
       ↓
[Redis Cache] ──── Cache Hit? ──→ 즉시 반환
       ↓ Cache Miss
[Redis Queue (BullMQ)]
       ↓
[Worker (Fly.io)]
       ├─ Cheap Model (Haiku) - 키워드 추출/분류
       ├─ RAG (pgvector) - 시맨틱 검색
       └─ Expensive Model (Sonnet) - 복잡한 분석 (선별적)
       ↓
[PostgreSQL 저장] → [Redis Cache 갱신]
```

### 2.1.1 처리 흐름
1. **동기 처리 (캐시 히트):** 캐시된 결과 즉시 반환 (~50ms)
2. **비동기 처리 (캐시 미스):** 
   - 작업 ID 즉시 반환
   - Worker에서 백그라운드 처리
   - 클라이언트 폴링 또는 SSE로 결과 수신

### 2.1.2 AI 모델 사용 전략
| 단계 | 모델 | 용도 | 비용 |
|------|------|------|------|
| 1차 | Haiku | 키워드 추출, 의도 분류 | 저 |
| 2차 | RAG | 벡터 유사도 검색 | 중 |
| 3차 | Sonnet | 복잡한 증상 분석 (선별적) | 고 |

## 3. 데이터베이스 설계 (Database Schema)

### 3.1 PostgreSQL (Supabase)
| 테이블명 | 주요 컬럼 | 비고 |
| :--- | :--- | :--- |
| `prescriptions` | `id(PK)`, `rep_code`, `modern_disease`, `indication`, `disease_content`, `prescription_modern` | 핵심 처방 데이터 |
| `ingredients` | `id(PK)`, `prescription_id(FK)`, `name`, `unit`, `amount` | 식재료 상세 |
| `search_logs` | `id(PK)`, `user_id`, `query`, `matched_code`, `created_at` | 검색 데이터 분석용 |
| `vectors` | `id(PK)`, `prescription_id(FK)`, `embedding_vector` | 시맨틱 검색용 벡터 데이터 (pgvector) |
| `ai_jobs` | `id(PK)`, `job_id`, `status`, `input`, `result`, `model_used`, `created_at`, `completed_at` | AI 작업 추적 |
| `cache_stats` | `id(PK)`, `cache_key`, `hit_count`, `last_hit_at` | 캐시 통계 (분석용) |

### 3.2 Redis (Upstash)
| 키 패턴 | 용도 | TTL |
| :--- | :--- | :--- |
| `search:{query_hash}` | 검색 결과 캐시 | 24h |
| `prescription:{rep_code}` | 처방 상세 캐시 | 7d |
| `youtube:{query_hash}` | YouTube 결과 캐시 | 6h |
| `commerce:{query_hash}` | 커머스 결과 캐시 | 1h |
| `rate:{ip}:{endpoint}` | Rate Limit 카운터 | 1m |
| `job:{job_id}` | 작업 상태/결과 | 1h |

## 4. 핵심 로직 및 API 설계

### 4.1 지능형 검색 엔진 (AI Search)

#### 4.1.1 동기 처리 흐름 (캐시 히트)
```
요청 → Redis 캐시 조회 → 결과 반환 (~50ms)
```

#### 4.1.2 비동기 처리 흐름 (캐시 미스)
```
1. [API] 요청 수신 → Redis 캐시 미스
2. [API] Redis Queue에 작업 등록 → job_id 즉시 반환
3. [Worker] 작업 수신
   ├─ Step 1: Haiku로 키워드 추출 (빠름, 저비용)
   ├─ Step 2: pgvector RAG 검색 (중비용)
   └─ Step 3: (필요시) Sonnet으로 심층 분석 (고비용, 선별적)
4. [Worker] 결과를 PostgreSQL 저장 + Redis 캐시 갱신
5. [Client] 폴링 또는 SSE로 결과 수신
```

#### 4.1.3 모델 선택 기준
| 조건 | 사용 모델 | 이유 |
|------|----------|------|
| 단순 키워드 검색 | RAG only | LLM 불필요 |
| 자연어 1문장 | Haiku + RAG | 빠른 키워드 추출 |
| 복합 증상/애매한 표현 | Haiku → RAG → Sonnet | 단계적 분석 |

### 4.2 외부 컨텐츠 매칭 (Action Bridge)
- **YouTube Link:** `prescription_modern` 정보를 키워드로 하여 실시간 영상 쿼리 수행 및 임베딩
- **Shopping Link:** `ingredients` 리스트 중 희귀 약선 재료를 추출하여 커머스 검색 결과 연결
- **Crawling Tool:** Ulixee Hero (headless browser) - 상세 문서: `docs/CRAWLING_DESIGN.md`
- **캐싱 전략:** YouTube(6h), Commerce(1h) 캐시로 크롤링 횟수 최소화

### 4.3 Rate Limiting 전략
| 엔드포인트 | 제한 | 구현 |
|------------|------|------|
| `/api/search` | 60 req/min | Redis 카운터 |
| `/api/search/ai` | 10 req/min | Redis 카운터 |
| `/api/youtube` | 30 req/min | Redis 카운터 |
| Worker AI 호출 | 100 req/min (전체) | Queue 조절 |

## 5. 상세 구현 마일스톤

### Phase 1: 기초 인프라
- [ ] Supabase DB 구축 및 기초 데이터 마이그레이션
- [ ] Redis (Upstash) 설정 - 캐시 및 Rate Limit
- [ ] Next.js API Routes 기본 구조
- [ ] 기본 UI (홈, 검색, 상세 페이지)

### Phase 2: 검색 엔진
- [ ] 키워드 기반 FTS 검색 구현
- [ ] pgvector 설정 및 벡터 임베딩 생성
- [ ] Redis Queue (BullMQ) 설정
- [ ] Fly.io Worker 배포
- [ ] Haiku 기반 키워드 추출 로직
- [ ] RAG 시맨틱 검색 통합

### Phase 3: 외부 연동 및 최적화
- [ ] Ulixee Hero 크롤러 설정
- [ ] YouTube 크롤러 구현 + 캐싱
- [ ] Naver/Coupang 커머스 크롤러 구현 + 캐싱
- [ ] Sonnet 모델 선별적 사용 로직
- [ ] 캐시 히트율 모니터링

### Phase 4: 수익화 및 개인화
- [ ] 제휴 마케팅 코드 삽입
- [ ] 사용자 검색 이력 기반 개인화 추천
- [ ] 개인화 리포트 기능

## 6. 보안 및 예외 처리

### 6.1 보안
- API Key 보안 (Environment Variables 관리)
- Supabase RLS (Row Level Security) 적용
- Redis 연결 TLS 암호화
- Worker 간 통신 인증 (API Key)

### 6.2 Rate Limiting
- Redis 기반 IP별 요청 카운터
- 429 응답 시 `Retry-After` 헤더 반환
- AI 엔드포인트 강화된 제한 (비용 보호)

### 6.3 예외 처리
- 검색 결과 부재 시 '유사 처방' 혹은 '전문가 상담 권고' 메시지 출력
- Worker 장애 시 Fallback: 동기 처리로 전환 (Haiku only)
- 외부 API 장애 시 캐시된 결과 또는 graceful degradation

### 6.4 모니터링
- Redis 캐시 히트율 추적
- AI 모델별 사용량/비용 모니터링
- Worker 작업 큐 길이 알림