## 유틸 함수
> 자주 사용되는 작은 기능을 함수로 추출하여 저장합니다.

### 상수
```js
// constant.ts

// API 관련 고정 URL
export const API_BASE_URL = 'https://api.example.com';
```

### 기능
```js
// dateUtil.ts
// This function converts a timestamp into YYYY-MM-DD format
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}
```