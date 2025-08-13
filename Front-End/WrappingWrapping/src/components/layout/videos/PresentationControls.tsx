// src/components/layout/videos/PresentationControls.tsx

import React from 'react';
import { Play, Square, SkipForward } from 'lucide-react';
import { theme } from '../../../styles/theme';

interface PresentationControlsProps {
  isMyTurn: boolean;
  currentSpeaker: number | null;
  myKey: number;
  onStartPresentation: () => void;
  onEndPresentation: () => void;
  presentationOrder: number[];
  currentIndex: number;
}

export const PresentationControls: React.FC<PresentationControlsProps> = ({
  isMyTurn,
  currentSpeaker,
  myKey,
  onStartPresentation,
  onEndPresentation,
  presentationOrder,
  currentIndex,
}) => {
  const isLastSpeaker = currentIndex === presentationOrder.length - 1;
  const nextSpeaker = !isLastSpeaker
    ? presentationOrder[currentIndex + 1]
    : null;

  if (!currentSpeaker) {
    return (
      <div className="text-center py-4">
        <span className="text-gray-400">발표 순서를 기다리는 중...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-gray-800 rounded-lg">
      {/* 현재 상태 표시 */}
      <div className="text-center">
        {isMyTurn ? (
          <div>
            <div className={`text-lg font-semibold text-${theme.primary} mb-2`}>
              🎤 내 차례입니다
            </div>
            <div className="text-sm text-gray-300">
              발표를 시작하거나 종료할 수 있습니다
            </div>
          </div>
        ) : (
          <div>
            <div className="text-lg font-semibold text-gray-300 mb-2">
              👁️ {currentSpeaker}님이 발표 중
            </div>
            <div className="text-sm text-gray-400">
              내 순서까지{' '}
              {presentationOrder.indexOf(Number(myKey)) - currentIndex}명 남음
            </div>
          </div>
        )}
      </div>

      {/* 컨트롤 버튼들 */}
      {isMyTurn && (
        <div className="flex gap-3">
          <button
            onClick={onStartPresentation}
            className={`
              flex items-center gap-2 px-4 py-2 
              bg-green-600 hover:bg-green-700 
              text-white rounded-lg transition-colors
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
            title="발표 시작 알림"
          >
            <Play className="w-4 h-4" />
            발표 시작
          </button>

          <button
            onClick={onEndPresentation}
            className={`
              flex items-center gap-2 px-4 py-2 
              bg-red-600 hover:bg-red-700 
              text-white rounded-lg transition-colors
            `}
            title={isLastSpeaker ? '발표 종료' : `다음: ${nextSpeaker}`}
          >
            {isLastSpeaker ? (
              <>
                <Square className="w-4 h-4" />
                발표 종료
              </>
            ) : (
              <>
                <SkipForward className="w-4 h-4" />
                다음 발표자
              </>
            )}
          </button>
        </div>
      )}

      {/* 다음 발표자 정보 */}
      {!isLastSpeaker && (
        <div className="text-center text-sm">
          <span className="text-gray-400">다음 발표자: </span>
          <span className={`text-${theme.primary} font-medium`}>
            {nextSpeaker === Number(myKey) ? '나' : nextSpeaker}
          </span>
        </div>
      )}

      {/* 진행률 바 */}
      <div className="w-full max-w-xs">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>진행률</span>
          <span>
            {currentIndex + 1}/{presentationOrder.length}
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className={`bg-${theme.primary} h-2 rounded-full transition-all duration-300`}
            style={{
              width: `${((currentIndex + 1) / presentationOrder.length) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
};
