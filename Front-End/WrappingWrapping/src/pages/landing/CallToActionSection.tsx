import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import LandingSectionHeader from '../../components/common/LandingSectionHeader';
import FilledButton from '../../components/common/FilledButton';

import LogoText from '../../assets/images/logo_text.png';
import LogoImage from '../../assets/images/logo_image.png';

const CallToActionSection: FC = () => {
  const navigate = useNavigate();

  return (
    <section className="min-h-0 lg:min-h-screen flex flex-col justify-between py-8 sm:py-12 lg:py-20">
      <div className="bg-black bg-opacity-15 py-16 sm:py-24 lg:py-32 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LandingSectionHeader
            title={
              <>
                지금 바로 <span className="text-watermelon">Pitch</span>:It과
                함께
                <br />
                실전처럼 연습하고, AI 피드백으로 성장하세요
              </>
            }
            text="여러분의 떨리는 첫 한마디, 그 용기 있는 시작을 Pitch:It이 옆에서 응원할게요!"
            showLogo={false}
          />

          <div className="mt-8 sm:mt-12 lg:mt-16">
            <FilledButton
              label="바로 시작하기"
              onClick={() => navigate('/login')}
              size="px-4 sm:px-6 lg:px-8 py-2 sm:py-3 lg:py-4 text-base sm:text-lg lg:text-xl font-bold"
            />
          </div>
        </div>
      </div>

      <div className="text-center mt-16 sm:mt-12 lg:mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <img
              src={LogoImage}
              alt="Pitch:It 로고"
              className="w-5 sm:w-6 h-5 sm:h-6"
            />
            <img src={LogoText} alt="Pitch:It" className="h-4 sm:h-5" />
          </div>
          <div className="w-4/5 mx-auto border-t border-watermelon pt-4">
            <div className="text-sm sm:text-base">
              Copyright Wrapping Wrapping
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CallToActionSection;
