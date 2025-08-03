import { FC } from 'react';
import LandingSectionHeader from '../../components/common/LandingSectionHeader';

const FeatureSection: FC = () => {

  return (
    <section className="min-h-screen justify-center py-20">
      <LandingSectionHeader title="Pitch:It이 이런 고민을 해결해드립니다!" />
      <div className="max-w-7xl mx-auto mt-16">
      </div>
    </section>
  );
};

export default FeatureSection;