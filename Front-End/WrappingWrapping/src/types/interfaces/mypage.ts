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

// 리포트 상세 정보 인터페이스
export interface ReportDetailData {
  user_id: number;
  interview_type: string;
  job_category: string;
  question: string;
  key_points: string[];
  star_method: string[];
  additional_questions: string[];
}

// 리포트 목록 아이템 인터페이스
export interface ReportListItem {
  id: number;
  date: string;
  job: string;
  topic: string;
  content: string;
  job_category: string;
  question: string;
  created_at: string;
  reportDetail?: ReportDetailData;
}
