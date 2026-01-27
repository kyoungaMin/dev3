# babiyagida Streamlit MVP

동의보감 기반 식약동원(食藥同源) 서비스의 MVP 버전입니다.

## 🚀 실행 방법

### 1. 의존성 설치

```bash
pip install -r requirements-streamlit.txt
```

### 2. 환경 변수 설정

`.env` 파일을 프로젝트 루트에 생성하고 다음 내용을 추가하세요:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
# Optional (서버 사이드 작업용)
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. 앱 실행

```bash
streamlit run streamlit_app.py
```

브라우저에서 `http://localhost:8501`로 접속하세요.

---

## 📁 파일 구조

```
app/
├── __init__.py
├── README.md
├── services/
│   ├── __init__.py
│   ├── supabase_client.py    # Supabase 연결 관리
│   ├── search_service.py     # 검색 로직 (증상/재료)
│   └── bookmark_service.py   # 북마크 CRUD
└── utils/
    ├── __init__.py
    ├── hash_utils.py         # 요청 해시 생성
    └── ui.py                 # UI 컴포넌트

streamlit_app.py              # 메인 앱 엔트리포인트
requirements-streamlit.txt    # Python 의존성
```

---

## 🔧 모듈별 역할

### `services/supabase_client.py`
- Supabase 클라이언트 싱글톤 관리
- 환경 변수 기반 설정
- 연결 테스트 함수

### `services/search_service.py`
- **`search_symptom(query, top_k, user_id)`**: 증상 기반 검색
- **`search_ingredient(ingredient, query, top_k, user_id)`**: 재료 기반 검색
- 요청 캐시 (`user_request_dedupe`) 활용
- 쿼터 체크 (`user_quota_monthly`)

### `services/bookmark_service.py`
- **`add_bookmark()`**: 북마크 추가
- **`remove_bookmark()`**: 북마크 삭제
- **`get_bookmarks()`**: 북마크 목록 조회
- **`is_bookmarked()`**: 북마크 여부 확인

### `utils/hash_utils.py`
- **`compute_request_hash()`**: 요청 중복 제거용 해시 생성
- SHA256 기반 결정적 해시

### `utils/ui.py`
- **`render_result_card()`**: 검색 결과 카드 렌더링
- **`render_bookmark_card()`**: 북마크 카드 렌더링
- 로딩/에러/빈 상태 컴포넌트

---

## 📊 표준 결과 형식

검색 서비스는 다음 형식의 dict 리스트를 반환합니다:

```python
{
    "type": "food" | "prescription",  # 음식 또는 처방
    "title": "음식/처방 이름",
    "summary": "적응증/효능 요약",
    "ingredients": ["재료1", "재료2", ...],  # 최대 5개
    "source_id": 123,  # traditional_foods.id
    "score": 0.95  # 유사도 점수 (향후 벡터 검색용)
}
```

---

## 🔄 React 전환 시 재사용 포인트

1. **서비스 레이어** (`app/services/`):
   - API 로직은 Next.js API Routes로 이식
   - 타입 정의는 TypeScript로 변환

2. **검색 로직** (`search_service.py`):
   - `search_symptom()`, `search_ingredient()` 인터페이스 유지
   - 벡터 검색 추가 시 동일 인터페이스 확장

3. **UI 컴포넌트**:
   - `ui.py`의 카드 구조 → React 컴포넌트로 변환
   - 스타일은 Tailwind CSS로 재작성

4. **해시 유틸리티**:
   - `hash_utils.py` → TypeScript 유틸리티로 변환 가능

---

## 📝 TODO (향후 개선)

- [ ] 벡터 검색 통합 (`embeddings` 테이블 활용)
- [ ] Supabase Auth 연동
- [ ] 검색 로그 기록 (`search_logs`)
- [ ] 쿼터 증가 로직 구현
- [ ] 캐시 만료 행 정리 스케줄러
- [ ] React/Next.js 버전 구현

---

## 📄 라이선스

© 2026 babiyagida. All rights reserved.
