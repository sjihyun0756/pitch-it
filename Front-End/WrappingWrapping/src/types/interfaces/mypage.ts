// 마이페이지 관련 타입 정의

// 사용자 정보 인터페이스
export interface UserInfo {
  id: number;
  email: string;
  nickname: string;
  profileImage?: string;
}

// 예약 정보 인터페이스
export interface ReservationInfo {
  id: number;
  scheduledTime: string;
  jobCategory: string;
  title: string;
  status: 'upcoming' | 'completed' | 'cancelled';
}
