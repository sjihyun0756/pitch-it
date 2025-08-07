import { FC } from 'react';
import Header from '../../components/layout/header/Header';
import HeroSection from './HeroSection';
import UserStorySection from './UserStorySection';
import FeatureSection from './FeatureSection';
import CallToActionSection from './CallToActionSection';
import { useNicknameStore } from '../../stores/useNicknameStore';

const LandingPage: FC = () => {
  const { nickname } = useNicknameStore();

  return (
    <div>
      <Header nickname={nickname} />
      <div>
        <HeroSection />
        <UserStorySection />
        <FeatureSection />
        <CallToActionSection />
      </div>
    </div>
  );
};

export default LandingPage;
