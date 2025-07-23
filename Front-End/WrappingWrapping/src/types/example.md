# 공통 타입 정의

## example

### User
```js
export interface User {
  name: string;
  nickname: string;
  email: string;
}
```
### ApiResponse
```js
export interface ApiResponse<T> {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
}
```