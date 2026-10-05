# subscription-api

원두 구독 서버입니다. 구독, 결제, 배송, 알림을 처리합니다.

```
npm install
npm run dev
```

| 환경 변수 | 뜻 |
|---|---|
| `PORT` | 서버 포트. 기본값은 3000 |
| `DB_PATH` | SQLite 파일. 기본값은 subscription.db |
| `GATEWAY_URL` | 결제사 주소 |
| `GATEWAY_TOKEN` | 결제사가 결과를 알릴 때 보내는 확인 값 |
| `CARRIER_URL` | 택배사 주소 |
| `SMS_URL` | 문자 서비스 주소 |
| `PUSH_URL` | 앱 알림 서비스 주소 |
