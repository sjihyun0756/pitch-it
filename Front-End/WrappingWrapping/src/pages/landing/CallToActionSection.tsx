import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import LandingSectionHeader from '../../components/common/LandingSectionHeader';
import FilledButton from '../../components/common/FilledButton';
import logoImage from '../../assets/images/logo_image.png';
import logoText from '../../assets/images/logo_text.png';

const CallToActionSection: FC = () => {
  const navigate = useNavigate();

  return (
    <section className="min-h-screen flex flex-col justify-between py-20">
      <div className="bg-black bg-opacity-15 py-32 text-center">
        <LandingSectionHeader 
          title={
            <>
              지금 바로 <span className="text-watermelon">Pitch</span>:It과 함께<br/>
              실전처럼 연습하고, AI 피드백으로 성장하세요
            </>
          }
          text="여러분의 떨리는 첫 한마디, 그 용기 있는 시작을 Pitch:It이 옆에서 응원할게요!"
          showLogo={false}/>

        <div className="mt-16">
          <FilledButton
              label="바로 시작하기"
              onClick={() => navigate('/login')}
              size="px-8 py-4 text-xl font-bold"
            />
        </div>
      </div>


      <div className="text-center mt-16">
        <div className="flex items-center justify-center gap-2 mb-4">
          <img src={logoImage} alt="Pitch:It 로고" className="w-6 h-6" />
          <img src={logoText} alt="Pitch:It" className="h-5" />
        </div>
        <div className="w-4/5 mx-auto border-t border-watermelon pt-4">
          <div className="text-m">
            Copyright Wrapping Wrapping
          </div>
        </div>
      </div>
      
    </section>
  );
};

export default CallToActionSection;