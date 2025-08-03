import { theme } from '../styles/theme';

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
};