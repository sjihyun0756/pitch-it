# 커스텀 훅
> 재사용 가능한 로직 묶음입니다.<br/>
> UI 없이 동작만 담당합니다.

```js
// useAuth.ts
// useAuth.ts
import { useState } from 'react';

// This hook manages authentication state
export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const login = () => {
    // Simulate login
    setIsLoggedIn(true);
  };

  const logout = () => {
    // Simulate logout
    setIsLoggedIn(false);
  };

  return { isLoggedIn, login, logout };
}
```
→ 로그인 상태를 기억하고 로그인/로그아웃 기능을 제공