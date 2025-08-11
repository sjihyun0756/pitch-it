import { FC } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { landingTexts } from '../../types/texts/LandingTexts';
import FilledButton from '../../components/common/FilledButton';

import LogoImage from '../../assets/images/logo_image.png';

const HeroSection: FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-0 sm:min-h-screen flex justify-center pt-8 sm:pt-16 lg:pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mt-6 p-4 sm:p-8 grid gap-8 grid-cols-1 md:grid-cols-[2fr_1fr] lg:grid-cols-[2fr_1fr] md:gap-12 lg:gap-16">
          <div>
            <div className="mb-4 text-5xl sm:text-7xl lg:text-9xl font-extrabold">
              {landingTexts.heroName}
            </div>

            <div className="mb-8 lg:mb-12 text-2xl sm:text-3xl lg:text-4xl font-bold">
              {landingTexts.heroTitle}
            </div>

            <div className="mb-8 lg:mb-12 text-base sm:text-xl lg:text-2xl">
              {landingTexts.heroDescription.map((line, index) => (
                <div key={index} className={index > 0 ? 'mt-2' : ''}>
                  {line}
                </div>
              ))}
            </div>

            <FilledButton
              label="지금 연습하러 가기"
              onClick={() => navigate('/main')}
              size="px-4 sm:px-6 lg:px-8 py-2 sm:py-3 lg:py-4 text-base sm:text-lg lg:text-xl font-bold"
            />
          </div>

          <div className="hidden md:flex justify-center">
            <motion.img
              src={LogoImage}
              alt="Pitch:It 복숭아 로고"
              className="w-60 sm:w-72 lg:w-80 h-60 sm:h-72 lg:h-80 object-contain"
              animate={{
                x: [0, 15, -15, 0],
                rotate: [0, 3, -3, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
