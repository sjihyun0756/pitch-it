import { FC } from 'react';
import { motion } from 'framer-motion';
import { landingTexts } from '../../types/LandingTexts';
import FilledButton from '../../components/common/FilledButton';

const HeroSection: FC = () => {
  return (
    <div className="min-h-screen flex justify-center pt-48">
      <div className="max-w-7xl w-full flex gap-16">
        
        <div className="flex-[2]">
          <div className="mb-4 text-9xl font-extrabold">
            {landingTexts.heroName}
          </div>
          
          <div className="mb-12 text-6xl font-bold">
            {landingTexts.heroTitle}
          </div>
          
          <div className="mb-12 text-3xl">
            {landingTexts.heroDescription.map((line, index) => (
              <div key={index} className={index > 0 ? "mt-2" : ""}>
                {line}
              </div>
            ))}
          </div>
          
          <FilledButton
            label="지금 연습하러 가기"
            onClick={() => alert('지금 연습하러 가기 버튼 누름 확인용 : 추후 링크 수정')}
            size="px-12 py-6 text-2xl font-bold"
          />
        </div>

        <div className="flex-[1] flex justify-center">
          <motion.img
            src="/src/assets/images/logo_image.png"
            alt="Pitch:It 복숭아 로고"
            className="w-96 h-96 object-contain"
            animate={{
              x: [0, 15, -15, 0], 
              rotate: [0, 3, -3, 0] 
            }}
            transition={{
              duration: 3, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
          />
        </div>
        
      </div>
    </div>
  );
};

export default HeroSection;