import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MicOff, VideoOff, LogOut, User } from 'lucide-react';
import { theme } from '../../styles/theme';

const RoomWaiting = () => {
  const navigate = useNavigate();
  const participants = [
    { id: 2, name: '2번 지원자' },
    { id: 3, name: '3번 지원자' },
    { id: 4, name: '4번 지원자' },
    { id: 5, name: '5번 지원자' },
  ];

  const handleExit = () => {
    navigate('/mypage');
  };

  return (
    <div className={`min-h-screen w-full bg-${theme.myBlack} text-${theme.myWhite} flex flex-col px-6 py-2 md:px-12`}>

      {/* 타이머 + 상단 안내 문구 + 나가기 */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className={`bg-${theme.primary} text-${theme.myBlack} font-extrabold px-4 py-1 rounded-full text-xl tracking-widest`}>
          04:42
        </div>
          <button className={`right-0 fixed bg-${theme.primary} p-3 rounded-full`} onClick={handleExit}>
            <LogOut className={`text-${theme.myBlack} w-6 h-6`} strokeWidth={2.5} />
          </button>
      </div>

      {/* 본문 레이아웃 */}
      <div className="flex flex-col md:flex-row flex-1 gap-8">
        {/* 좌측: 참가자 목록 (중간 이상 사이즈에서만 노출) */}
        <div className="hidden md:flex w-[400px] flex-col items-center space-y-6">
          <div className="flex flex-col gap-4 text-center">
            {participants.map((p) => (
              <div key={p.id}>
                <div className={`border border-${theme.primary} rounded-2xl flex flex-col items-center justify-center w-[200px] h-[110px]`}>
                  <User className={`w-20 h-20 text-${theme.primary}`} strokeWidth={0.5} />
                </div>
                <span className="text-xs mt-2">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
        {/* 우측: 메인 비디오 + 컨트롤 */}
        <div className="flex-1 flex flex-col justify-center">
          <p className="mb-5 text-xl md:text-2xl font-light text-center md:text-center">
            <span className={`text-${theme.primary} font-medium`}>카메라</span> /{' '}
            <span className={`text-${theme.primary} font-medium`}>음성</span> 상태를 점검하세요.
          </p>
          {/* 고정 비율 비디오 박스 */}
          <div className={`flex-col w-auto h-auto aspect-video border border-${theme.primary} rounded-3xl flex items-center justify-center`}>
            <User className={`flex-col flex w-32 h-32 md:w-96 md:h-96 text-${theme.primary}`} strokeWidth={0.2} />
          </div>
            {/* 컨트롤 버튼 */}
            <div className="relative bottom-16 flex justify-center mt-6 space-x-5 md:space-x-7">
              <button className={`bg-${theme.primary} p-2 rounded-full`}>
                <MicOff className={`text-${theme.myBlack} w-5 h-5 `} strokeWidth={2.5} />
              </button>
              <button className={`bg-${theme.primary} p-2 rounded-full`}>
                <VideoOff className={`text-${theme.myBlack} w-5 h-5`} strokeWidth={2.5} />
              </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RoomWaiting;
