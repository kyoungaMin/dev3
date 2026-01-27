# 📚 문서 허브 (Documentation Index)

이 디렉토리는 **동의보감 기반 웰니스 앱 프로젝트**의 모든 핵심 문서를 한곳에서 탐색할 수 있는 문서 허브입니다.

> 목적: **설계 기준을 명확히 하고, 언제든지 작업을 이어갈 수 있게 하기 위함**

---

## 🧠 핵심 기준 문서 (반드시 먼저 읽기)

### 1️⃣ AI 공통 컨텍스트

* 📄 [`ai_context.md`](ai_context.md)
* 임베딩 전략, 검색 플로우, 비용 절감 원칙
* 모든 Cursor AI Agent 작업의 **기준 문서(헌법)**

---

## 🚀 개발 프로세스 문서

### 2️⃣ MVP → 배포 Agent 자동 루틴

* 📄 [`MVP_to_Deploy_Agent_Routine.md`](MVP_to_Deploy_Agent_Routine.md)
* 기획부터 배포까지 단계별 Agent 사용 가이드
* 혼자 개발해도 팀처럼 일하기 위한 표준 루틴

---

## 🧬 데이터 & 임베딩 설계

### 3️⃣ 임베딩 & 검색 설계

* 📄 [`embedding_and_search_design.md`](embedding_and_search_design.md)
* 임베딩 캐시 구조
* content_type 표준
* 증상 → 추천 / 재료 → 효능 하이브리드 검색

---

## 🛠 운영 & 확장 문서

### 4️⃣ 배포 및 운영 가이드

* (예정) Streamlit / FastAPI 배포 가이드
* 환경변수, 비용 관리, 모니터링

### 5️⃣ 데이터 수집 파이프라인

* (예정) Ulixee Hero 기반 크롤링 → 정규화 → 임베딩 흐름

---

## 🗂 문서 사용 가이드

* **설계 변경 전** → `ai_context.md` 확인
* **작업 막힐 때** → `MVP_to_Deploy_Agent_Routine.md`에서 현재 STEP 확인
* **임베딩/검색 수정 시** → `embedding_and_search_design.md` 참고

---

## 🔖 문서 추가 규칙

* 새로운 주요 설계 문서는 `docs/` 하위에 추가
* 반드시 이 `index.md`에 링크 추가
* 문서 간 중복 설명은 최소화하고, 기준 문서로 링크

---

## ✨ 한 줄 요약

> 이 문서 허브는 **프로젝트의 기억 장치이자, AI와 사람의 공통 언어**다.
