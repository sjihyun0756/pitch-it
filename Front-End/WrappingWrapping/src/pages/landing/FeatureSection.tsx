import { FC } from 'react';
import LandingSectionHeader from '../../components/common/LandingSectionHeader';
import FeatureCard from '../../components/common/FeatureCard';
import { landingTexts } from '../../types/texts/LandingTexts';

const FeatureSection: FC = () => {

  return (
    <section className="min-h-screen justify-center py-20">
      <LandingSectionHeader 
          title={
            <>
              <span className="text-watermelon">Pitch</span>:It이 이런 고민을 해결해드립니다!<br/>
            </>
          }
          />
      <div className="max-w-7xl mx-auto mt-16 px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {landingTexts.features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              subtitle={feature.subtitle}
              features={feature.features}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;