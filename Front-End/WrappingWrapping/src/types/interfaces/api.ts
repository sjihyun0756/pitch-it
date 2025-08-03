// API 응답 타입 정의
export interface ApiResponse<T = any> {
  isSuccess: true;
  code: string;
  message: string;
  result: T;
}

// API 에러 응답 타입 정의
export interface ApiErrorResponse {
  isSuccess: false; // false가 들어오면 자동으로 ApiErrorResponse 타입으로 인식
  code: string;
  message: string;
  result?: null;
}

// 토큰 재발급 응답 타입
export interface ReissueTokenResponse {
  accessToken: string;
  refreshToken?: string;
}

// 토큰 재발급 요청 데이터 타입
export interface ReissueRequestData {
  refresh: string | null;
}

export interface UseApiReturn<T> {
  data: T | null; // result 부분 (주로 사용)
  response: ApiResponse<T> | null; // 전체 응답 (code, message 확인용)
  loading: boolean; // 로딩 상태 (UI 표시용)
  error: string | null; // 에러 메시지 (에러 표시용)
}

export const API_BASE_URL = 'http://localhost:8080/api/v1';
