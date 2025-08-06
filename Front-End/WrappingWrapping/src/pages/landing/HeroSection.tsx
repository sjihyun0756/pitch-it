import { FC } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { landingTexts } from '../../types/texts/LandingTexts';
import FilledButton from '../../components/common/FilledButton';

const HeroSection: FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex justify-center pt-24">
      <div className="max-w-6xl w-full flex gap-16">
        
        <div className="flex-[2]">
          <div className="mb-4 text-8xl font-extrabold">
            {landingTexts.heroName}
          </div>
          
          <div className="mb-12 text-4xl font-bold">
            {landingTexts.heroTitle}
          </div>
          
          <div className="mb-12 text-2xl">
            {landingTexts.heroDescription.map((line, index) => (
              <div key={index} className={index > 0 ? "mt-2" : ""}>
                {line}
              </div>
            ))}
          </div>
          
          <FilledButton
            label="지금 연습하러 가기"
            onClick={() => navigate('/login')}
            size="px-8 py-4 text-xl font-bold"
          />
        </div>

        <div className="flex-[1] flex justify-center">
          <motion.img
            src="/src/assets/images/logo_image.png"
            alt="Pitch:It 복숭아 로고"
            className="w-80 h-80 object-contain"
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