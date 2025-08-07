import { FC } from 'react';
import { theme } from '../styles/theme';
import { notFoundTexts } from '../types/texts/404Texts';
import LinedButton from '../components/common/LinedButton';
import { useNavigate } from 'react-router-dom';

const NotFound: FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-screen">
      <div className="flex flex-col items-center justify-center h-full">
        <div className="flex flex-col items-center sm:items-start sm:flex-row py-12 gap-2 sm:gap-12 w-full justify-center bg-black/20">
          <img
            src={`/src/assets/icons/404Icon.svg?v=${Date.now()}`}
            className="max-w-[200px]"
            alt="404 Not Found Icon"
          ></img>
          <div className="flex flex-col items-center sm:items-start justify-center">
            <h1 className={`text-6xl font-extrabold text-${theme.primary}`}>
              {notFoundTexts.code}
            </h1>
            <div className={`text-xl my-4 text-${theme.primary}`}>
              {notFoundTexts.title}
            </div>
            <div className={`font-thin text-center md:text-left`}>
              {notFoundTexts.content.split('\n').map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
            <LinedButton
              label="메인 페이지로 돌아가기"
              onClick={() => navigate('/')}
              size="py-1 px-5 mt-6 sm:mt-4"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
