import { FC } from 'react';
import Header from '../../components/layout/header/Header';
import HeroSection from './HeroSection';

const LandingPage: FC = () => {
  return (
    <div>
      <Header nickname="jindoll2" />
      <div>
        <HeroSection/>



      </div>
    

    </div>
  );

};

export default LandingPage;