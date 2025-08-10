import { FC } from 'react';
import LandingSectionHeader from '../../components/common/LandingSectionHeader';
import FeatureCard from '../../components/common/FeatureCard';
import { landingTexts } from '../../types/texts/LandingTexts';

const FeatureSection: FC = () => {

  return (
    <section className="min-h-0 lg:min-h-screen justify-center py-8 sm:py-12 lg:py-20">
      <LandingSectionHeader
        title={
          <>
            <span className="text-watermelon">Pitch</span>:It이 이런 고민을 해결해드립니다!<br />
          </>
        }
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="m-4 lg:mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-6 lg:gap-4">
            {landingTexts.features.map((feature, index) => (
              <div key={index} className={index === 2 ? "md:col-span-2 lg:col-span-1" : ""}>
                <FeatureCard
                  icon={feature.icon}
                  title={feature.title}
                  subtitle={feature.subtitle}
                  features={feature.features}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;