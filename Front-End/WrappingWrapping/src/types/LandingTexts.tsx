import { theme } from '../styles/theme';
import userImage1 from '../assets/images/userstory_user1.png';
import userImage2 from '../assets/images/userstory_user2.png';
import userImage3 from '../assets/images/userstory_user3.png';

export const landingTexts = {
  heroName: (
    <span>
      <span className={`text-${theme.primary}`}>Pitch</span>:It
    </span>
  ),

  heroTitle: (
    <span>
      발표가 두렵지 않은 <span className={`text-${theme.primary}`}>AI 면접 연습실</span>
    </span>
  ),

  heroDescription: [
    "실전 PT 면접처럼,",
    "랜덤 주제, 발표 순서, 시간 제한까지 완벽하게 시뮬레이션 가능!",
    "AI 기반 리포트로 나의 성장도 확인해보세요!"
  ],

  userstories: [
    {
      message: "실전 감각을 기르기가 너무 어려워요. 실전 감각을 키우고 싶은데, 혼자 연습하는 건 한계가 있더라구요",
      position: "백엔드 개발자 희망, 취업 준비 3개월차",
      imageUrl: userImage1,
      direction: "left" as const
    },
    {
      message: "스터디원들과 시간을 맞추는 게 점점 어려워지더라고요. 그래서 제가 원하는 시간에, 혼자서도 몰입해서 면접 연습할 수 있는 환경이 필요했어요.",
      position: "QA 엔지니어 희망, 취업 준비 6개월차", 
      imageUrl: userImage2,
      direction: "right" as const
    },
    {
      message: "스터디를 하다 보면 매번 시간을 조율하는 게 은근히 스트레스였어요. 그래서 제가 편한 시간에 면접 연습을 할 수 있었으면 좋겠다고 늘 생각했어요.",
      position: "UX 디자이너 준비 중, 취업 준비 4개월차",
      imageUrl: userImage3,
      direction: "left" as const
    }
  ]

};