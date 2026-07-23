# 🛡️ Fullstack Reliability Lab (Dayainow Lab Series #04)

> **풀스택 시스템 신뢰성(Reliability) & 결함 관용 아키텍처 패턴 실습 랩**  
> API 멱등성(Idempotency Key), 지수 백오프(Exponential Backoff) 재시도 메커니즘, 낙관적 락(Optimistic Concurrency Control), Stale-While-Revalidate Caching 및 서킷 브레이커 패턴 실습 스튜디오.

---

## 📌 1. 프로젝트 개요 (Overview)

분산 시스템 및 풀스택 환경에서는 **네트워크 순간 장애, 중복 결제/주문 수신, 동시성 데이터 충돌, 백엔드 마비**가 빈번히 발생합니다. 본 랩은 단순 기능 구현을 넘어 **"네트워크나 서버가 언제든 실패할 수 있다"**는 전제 하에 시스템 신뢰성과 데이터 정합성을 보장하는 패턴을 실습합니다.

---

## 🛠️ 2. 기술 스택 (Tech Stack)

| 구 분 | 기술 스택 / 패턴 | 주요 용도 |
| :--- | :--- | :--- |
| **Patterns** | Idempotency Key, Exponential Backoff, Optimistic Lock | 결합 관용 및 동시성 제어 아키텍처 패턴 |
| **Runtime & Test** | TypeScript, Vitest, Node.js | 결함 시뮬레이션 및 유닛/시나리오 테스트 검증 |

---

## 💡 3. 핵심 학습 모듈 (Key Learning Modules)

### 1) [API 멱등성 보장 (`idempotency.ts`)](file:///Users/dobedub/Documents/source/lab/fullstack-reliability-lab/src/idempotency.ts)
- **위치**: `src/idempotency.ts`
- **핵심**: HTTP `Idempotency-Key` 헤더 수신, 메모리/Redis 락 캡처 및 동일 요청 2회 수신 시 캐시된 결과 재반환(중복 결제 차단).

### 2) [지수 백오프 재시도 (`retry.ts`)](file:///Users/dobedub/Documents/source/lab/fullstack-reliability-lab/src/retry.ts)
- **위치**: `src/retry.ts`
- **핵심**: Exponential Backoff + Full Jitter 알고리즘으로 분산 서버 동시 재요청 폭주(Thundering Herd) 문제 방지.

### 3) [낙관적 동시성 제어 (`optimistic.ts`)](file:///Users/dobedub/Documents/source/lab/fullstack-reliability-lab/src/optimistic.ts)
- **위치**: `src/optimistic.ts`
- **핵심**: 데이터 `version` 필드 기반 동시 수정 검증 및 충돌 발생 시 `OptimisticLockError` 발생 후 재시도 처리.

### 4) [Stale-While-Revalidate 캐싱 (`stale-revalidate.ts`)](file:///Users/dobedub/Documents/source/lab/fullstack-reliability-lab/src/stale-revalidate.ts)
- **위치**: `src/stale-revalidate.ts`
- **핵심**: 캐시 데이터를 즉시 반환(Fast Return)하고 백그라운드에서 최신 데이터를 비동기 재검증(Background Revalidate).

---

## 🎯 4. 시니어 기술 면접 대비 Q&A (Senior Deep-Dive)

<details>
<summary><strong>Q1. PG 결제나 포인트 차감 시 멱등성(Idempotency Key)을 어떻게 보장하나요?</strong></summary>

> **A1.** 클라이언트는 요청마다 고유 UUID(Idempotency Key)를 헤더에 담아 전송합니다. 서버는 이 키를 Redis 등 분산 락에 먼저 저장(Status: PROCESSING)하고 결제를 진행합니다. 동일한 키로 요청이 또 오면 이전 결과를 캐시에서 즉시 반환(HTTP 200 OK)하여 중복 결제를 물리적으로 차단합니다.
</details>

<details>
<summary><strong>Q2. 재시도(Retry) 시 Exponential Backoff에 Jitter(무작위 지연)를 추가해야 하는 이유는?</strong></summary>

> **A2.** 단순히 `2s, 4s, 8s`로 재시도하면 서버가 복구되는 순간 수만 개의 클라이언트가 정확히 동시에 재요청을 보내 다시 서버를 마비시키는 **Thundering Herd** 문제가 발생합니다. 지수 백오프 시간에 무작위 랜덤값(Jitter)을 섞어 요청 시간을 분산시켜야 서버 부담을 완화할 수 있습니다.
</details>

<details>
<summary><strong>Q3. 비관적 락(Pessimistic Lock) 대 낙관적 락(Optimistic Lock)의 선택 기준은?</strong></summary>

> **A3.** 비관적 락(`SELECT FOR UPDATE`)은 DB 레벨에 락을 걸어 트래픽이 많을 때 데드락(Deadlock) 위험이 크고 레이턴시가 깁니다. 충돌 빈도가 적은 일반적인 B2B 환경에서는 데이터에 `version` 버전을 두고 수정 시점에 일치 여부를 검증하는 낙관적 락이 훨씬 높은 처리량(Throughput)을 제공합니다.
</details>

---

## 🏃 5. 로컬 실행 & 시나리오 테스트 (How to Run)

```bash
# 1. 의존성 설치
npm install

# 2. 신뢰성 시나리오 테스트 실행
npm test
```

---

## 🗺️ 6. Dayainow Lab Series 전체 로드맵

| No | 레포지토리 명 | 핵심 다루는 주제 | 링크 |
| :---: | :--- | :--- | :---: |
| **01** | `b2b-mes-admin-lab` | FSD Next.js, High-Perf Grid, MFE, BFF, State | [GitHub Repo](https://github.com/dayainow/b2b-mes-admin-lab) |
| **02** | `frontend-performance-lab` | Vite/Webpack, Canvas/SVG, RN WebView Bridge, PWA | [GitHub Repo](https://github.com/dayainow/frontend-performance-lab) |
| **03** | `frontend-coding-interview-lab` | 프론트엔드 코딩 테스트 & 바닐라/React 구현 패턴 | [GitHub Repo](https://github.com/dayainow/frontend-coding-interview-lab) |
| **04** | `fullstack-reliability-lab` | 멱등성, 낙관적 락, 재시도 & 서킷 브레이커 | [GitHub Repo](https://github.com/dayainow/fullstack-reliability-lab) |
| **05** | `backend-performance-lab` | 고성능 백엔드 아키텍처 및 대용량 처리 | [GitHub Repo](https://github.com/dayainow/backend-performance-lab) |
| **06** | `docker-infra-lab` | 도커 컨테이너화 및 인프라 오케스트레이션 | [GitHub Repo](https://github.com/dayainow/docker-infra-lab) |
| **07** | `llm-rag-data-platform-lab` | LLM, RAG 벡터 스토어 및 데이터 파이프라인 | [GitHub Repo](https://github.com/dayainow/llm-rag-data-platform-lab) |
| **08** | `ai-product-patterns-lab` | AI 서빙 패턴 및 제품 연동 아키텍처 | [GitHub Repo](https://github.com/dayainow/ai-product-patterns-lab) |
| **09** | `android-architecture-lab` | 안드로이드 아키텍처 및 모바일 개발 패턴 | [GitHub Repo](https://github.com/dayainow/android-architecture-lab) |
| **10** | `frontend-security-lab` | 프론트엔드 보안 & 웹 보안 실습 | [GitHub Repo](https://github.com/dayainow/frontend-security-lab) |
