# Fullstack Reliability Lab

프론트엔드와 백엔드 경계에서 자주 터지는 안정성 문제를 재현하고, 실패 처리 전략을 테스트하는 랩입니다.

## Scenarios

- **Retry with backoff**: 일시적 실패를 제한된 재시도로 복구합니다.
- **Idempotency**: 중복 요청이 같은 결과를 반환하도록 보장합니다.
- **Optimistic rollback**: 낙관적 업데이트 실패 시 UI 상태를 되돌립니다.
- **Stale revalidation**: 캐시된 데이터를 즉시 보여주고 백그라운드에서 갱신합니다.

## Run

```bash
npm install
npm test
npm run build
```

## Measurement Notes

실험 결과는 [docs/measurements.md](docs/measurements.md)에 기록합니다.
