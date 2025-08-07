import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MicOff, VideoOff, LogOut, User } from 'lucide-react';
import { theme } from '../../styles/theme';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import 'overlayscrollbars/overlayscrollbars.css';
import FilledButton from '../../components/common/FilledButton';
import { AuthUtils } from '../../utils/authUtils';

const RoomPresentation = () => {
  const navigate = useNavigate();
  const name = AuthUtils.getUserData()?.name || '사용자';

  const participants = [
    { id: 2, name: '2번 지원자' },
    { id: 3, name: '3번 지원자' },
    { id: 4, name: '4번 지원자' },
    { id: 5, name: '5번 지원자' },
  ];

  const handleExit = () => {
    navigate('/mypage');
  };

  const handleFinish = () => {
    console.log('발표 종료');
  };

  return (
    <div
      className={`min-h-screen w-full bg-${theme.myBlack} text-${theme.myWhite} flex flex-col px-6 md:px-32`}
    >
      {/* 타이머 + 상단 안내 문구 + 나가기 */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div
          className={`left-5 top-5 fixed bg-${theme.primary} text-${theme.myBlack} font-extrabold px-4 py-1 rounded-full text-xl tracking-widest`}
        >
          04:42
        </div>
        <button
          className={`right-5 top-5 fixed bg-${theme.primary} p-3 rounded-full`}
          onClick={handleExit}
        >
          <LogOut
            className={`text-${theme.myBlack} w-6 h-6`}
            strokeWidth={2.5}
          />
        </button>
      </div>

      {/* 본문 레이아웃 */}
      <div className="flex flex-col lg:flex-row flex-1 min-w-[360px]">
        {/* 참가자 목록 영역만 스크롤 디자인 */}
        <div className="w-full lg:w-[25%] order-2 lg:order-1 flex justify-center items-center">
          <OverlayScrollbarsComponent
            options={{
              scrollbars: {
                // autoHide: 'scroll',
                // autoHideDelay: 500,
                theme: 'os-theme-dark',
              },
            }}
            className="w-full max-w-full overflow-x-auto md:overflow-visible"
          >
            <div className="flex flex-row lg:flex-col gap-4 px-1 pb-2 min-w-max justify-center">
              {participants.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col items-center flex-shrink-0"
                >
                  <div
                    className={`border border-${theme.primary} rounded-2xl flex flex-col items-center justify-center w-[150px] h-[90px]`}
                  >
                    <User
                      className={`w-16 h-16 text-${theme.primary}`}
                      strokeWidth={0.5}
                    />
                  </div>
                  <span className="text-xs mt-2">{p.name}</span>
                </div>
              ))}
            </div>
          </OverlayScrollbarsComponent>
        </div>

        {/* 우측: 메인 비디오 + 컨트롤 */}
        <div className="flex-1 flex flex-col justify-center order-1 md:order-1 h-auto">
          <p className="mb-5 text-xl md:text-2xl font-light text-center md:text-center">
            <span className={`text-${theme.primary} font-medium`}>
              1번 지원자
            </span>{' '}
            님이 발표중입니다.
          </p>
          {/* 고정 비율 비디오 박스 */}
          <div
            className={`w-full max-w-[800px] aspect-video border border-${theme.primary} rounded-3xl flex items-center justify-center mx-auto`}
          >
            <User
              className={`w-[50%] h-[50%] text-${theme.primary}`}
              strokeWidth={0.2}
            />
          </div>
          {/* 컨트롤 버튼 */}
          <div className="relative bottom-4 flex justify-center mt-6 space-x-5 md:space-x-7">
            <FilledButton
              label="발표 종료"
              onClick={handleFinish}
              size="pl-12 pr-12 pt-1 pb-1"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomPresentation;
