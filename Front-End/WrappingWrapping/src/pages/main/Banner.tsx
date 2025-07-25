import { FC } from 'react';
import { bannerTexts } from '../../types/MainTexts';
import FilledButton from '../../components/common/FilledButton';

const Banner: FC = () => {
  return (
    <div
      className={`flex flex-col justify-center items-center bg-black bg-opacity-15 px-16 py-8`}
    >
      <div className="w-fit flex flex-col items-end">
        {bannerTexts.bannerMessage}
        <FilledButton
          label="회의 만들기"
          onClick={() => alert('회의 만들기 clicked')}
          size="mt-6 px-6 py-2"
        />
      </div>
    </div>
  );
};

export default Banner;
