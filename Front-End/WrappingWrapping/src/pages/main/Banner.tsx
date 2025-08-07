import { bannerTexts } from '../../types/texts/MainTexts';
import FilledButton from '../../components/common/FilledButton';
import { useNavigate } from 'react-router-dom';

const Banner = () => {
  const navigate = useNavigate();

  return (
    <div
      className={`flex flex-col justify-center items-center bg-black bg-opacity-15 px-16 py-8`}
    >
      <div className="w-fit flex flex-col items-end">
        {bannerTexts.bannerMessage}
        <FilledButton
          label="회의 만들기"
          onClick={() => navigate('/room/reservation')}
          size="mt-6 px-6 py-2"
        />
      </div>
    </div>
  );
};

export default Banner;
