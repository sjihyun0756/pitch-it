import { FC } from 'react';
import Header from '../../components/layout/header/Header';
import HeroSection from './HeroSection';
import UserStorySection from './UserStorySection';
import FeatureSection from './FeatureSection';
import CallToActionSection from './CallToActionSection';

const LandingPage: FC = () => {
  return (
    <div>
      <Header nickname="jindoll2" />
      <div>
        <HeroSection />
        <UserStorySection/>
        <FeatureSection/>
        <CallToActionSection/>
      </div>
    </div>
  );
};

export default LandingPage;