# API 관련 코드
> 백엔드 서버에 요청하는 API 호출 코드를 저장합니다.

```js
// auth.ts
import apiController from './apiController';

interface LoginPayload {
  email: string;
  password: string;
}

// Send login request to server
export async function loginUser(payload: LoginPayload) {
  const response = await apiController.post('/login', payload);
  return response.data;
}
```