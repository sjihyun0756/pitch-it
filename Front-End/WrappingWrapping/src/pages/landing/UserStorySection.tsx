import { FC } from 'react';
import UserStoryCard from '../../components/common/UserStoryCard';
import LandingSectionHeader from '../../components/common/LandingSectionHeader';
import { landingTexts } from '../../types/texts/LandingTexts';

const UserStorySection: FC = () => {

  return (
    <section className="min-h-screen justify-center py-20">
      <LandingSectionHeader title="혼자 연습하다 보면, 나만 부족한 것 같아 불안하죠" />
      
      <div className="max-w-7xl mx-auto mt-16">
        {landingTexts.userstories.map((userstory, index) => (
          <UserStoryCard
            key={index}
            message={userstory.message}
            position={userstory.position}
            imageUrl={userstory.imageUrl}
            direction={userstory.direction}
          />
        ))}
      </div>
    </section>
  );
};

export default UserStorySection;