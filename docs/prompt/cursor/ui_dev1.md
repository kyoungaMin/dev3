docs/ai_context.md를 공통 컨텍스트로 사용해.

Use frontend-tailwind-engineer.
Streamlit로 1차 MVP 화면을 구현해줘. (최종 React로 옮기기 쉬운 구조로)

목표 기능 2개:
A) 사용자 증상(자연어) → 음식/처방 추천
B) 음식/재료 검색 → 효능/적응증 찾기

구현 요구사항:
1) 파일 구조
- streamlit_app.py (UI 엔트리)
- app/services/supabase_client.py (Supabase 연결)
- app/services/search_service.py (검색 API 호출/쿼리)
- app/services/bookmark_service.py (북마크 CRUD)
- app/utils/hash_utils.py (request_hash 생성)
- app/utils/ui.py (카드 렌더 등)

2) 화면(UI)
- 탭 2개: "증상으로 추천", "재료로 찾기"
- 공통: top_k 슬라이더(기본 8), 로딩 스피너, 에러 메시지, 결과 없을 때 안내
- 결과 카드 구성: 제목(음식/처방), 적응증 요약, 대표 재료(있으면), 버튼(북마크)
- 북마크 성공/실패 토스트 또는 st.success/st.error

3) 검색 로직 (현재는 stub 가능하지만 인터페이스 고정)
- search_symptom(query: str, top_k: int, user_id: str|None) -> list[dict]
- search_ingredient(ingredient: str, query: str|None, top_k: int, user_id: str|None) -> list[dict]
- 반환 dict 표준:
  {
    "type": "food"|"prescription",
    "title": "...",
    "summary": "...",         # 적응증/설명 요약
    "ingredients": ["..."],   # 대표 재료
    "source_id": 123,         # traditional_foods 또는 master id
    "score": 0.0
  }

4) 비용 최적화 고려(중요)
- user_request_dedupe 테이블을 사용해 동일 요청은 결과를 재사용(TTL 24h)
  - request_hash는 (request_type + query + ingredient + top_k + personalization_level) 기반 sha256
- user_quota_monthly가 있으면, 한도 초과 시
  - AI/벡터 재랭킹 없이 키워드 기반(또는 단순 필터) 결과만 제공하는 degrade 모드로 처리
- search_logs가 있으면 cache_hit/used_model 기록하는 함수는 placeholder로 분리

5) 인증
- Streamlit MVP에서는 1차로 user_id를 입력받는 방식(텍스트 입력) 또는 st.secrets로 처리해도 됨.
- (선택) Supabase Auth를 붙일 수 있으면 간단 로그인 UI도 제안

6) 환경 변수
- SUPABASE_URL
- SUPABASE_ANON_KEY (읽기/유저 RLS용)
- SUPABASE_SERVICE_ROLE_KEY (서버가 필요할 때만; MVP에서는 가능하면 사용하지 말 것)

7) 실행 방법 문서 포함
- pip install streamlit supabase python-dotenv
- streamlit run streamlit_app.py

출력:
- 위 파일 구조대로 전체 코드 생성
- 각 모듈 역할 설명(짧게)
- TODO: React 전환 시 재사용할 서비스 레이어 포인트 정리
