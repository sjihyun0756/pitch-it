// src/pages/TimerSyncDemo.tsx

import React, { useState, useEffect } from 'react';
import { useTimerStore } from '../stores/useTimerStore';
import { SimpleWebSocketService } from '../services/SimpleWebSocketService';

const TimerSyncDemo: React.FC = () => {
  const [roomId] = useState('demo-room-123');
  const [myKey] = useState('user-' + Math.random().toString(36).substr(2, 9));
  const [isHost, setIsHost] = useState(false);
  const [wsService, setWsService] = useState<SimpleWebSocketService | null>(null);
  // const [connectedUsers, setConnectedUsers] = useState<string[]>([]);

  const {
    countdown,
    currentSpeakerIndex,
    isPresentationActive,
    setCountdown,
    setCurrentSpeakerIndex,
    setIsPresentationActive,
    syncFromMessage,
  } = useTimerStore();

  // WebSocket 서비스 초기화
  useEffect(() => {
    const service = new SimpleWebSocketService();
    service.connect(roomId, myKey, isHost);
    setWsService(service);

    // 동기화 메시지 리스너
    const handleTimerSync = (event: CustomEvent) => {
      const message = event.detail;
      if (message.roomId === roomId && message.sender !== myKey) {
        console.log('동기화 메시지 수신:', message);
        syncFromMessage(message);
      }
    };

    window.addEventListener('timerSync', handleTimerSync as EventListener);

    return () => {
      service.cleanup();
      window.removeEventListener('timerSync', handleTimerSync as EventListener);
    };
  }, [roomId, myKey, isHost, syncFromMessage]);

  // 타이머 시뮬레이션
  useEffect(() => {
    if (!isHost || !wsService) return;

    const interval = setInterval(() => {
      if (countdown > 0) {
        const newCountdown = countdown - 1;
        setCountdown(newCountdown);
        
        // 동기화 메시지 전송
        wsService.updateTimer(newCountdown, currentSpeakerIndex, isPresentationActive);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [countdown, currentSpeakerIndex, isPresentationActive, isHost, wsService, setCountdown]);

  const handleHostToggle = () => {
    setIsHost(!isHost);
    if (wsService) {
      wsService.cleanup();
      wsService.connect(roomId, myKey, !isHost);
    }
  };

  const handleResetTimer = () => {
    if (wsService && isHost) {
      setCountdown(600);
      setCurrentSpeakerIndex(0);
      setIsPresentationActive(false);
      wsService.resetTimer();
    }
  };

  const handleModeChange = () => {
    if (wsService && isHost) {
      const newMode = !isPresentationActive;
      setIsPresentationActive(newMode);
      wsService.changeMode(newMode);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">타이머 동기화 데모</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 왼쪽 패널 - 타이머 상태 */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">타이머 상태</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                남은 시간
              </label>
              <div className="text-4xl font-mono text-center bg-gray-100 p-4 rounded">
                {formatTime(countdown)}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                현재 발표자
              </label>
              <div className="text-lg text-center bg-blue-100 p-2 rounded">
                {currentSpeakerIndex + 1}번
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                모드
              </label>
              <div className={`text-lg text-center p-2 rounded ${
                isPresentationActive ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
              }`}>
                {isPresentationActive ? '발표 모드' : '주제 읽기 모드'}
              </div>
            </div>
          </div>
        </div>

        {/* 오른쪽 패널 - 컨트롤 */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">컨트롤</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                사용자 정보
              </label>
              <div className="text-sm space-y-1">
                <div>방 ID: {roomId}</div>
                <div>내 키: {myKey}</div>
                <div>역할: {isHost ? '호스트' : '참여자'}</div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleHostToggle}
                className={`w-full px-4 py-2 rounded font-medium ${
                  isHost 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isHost ? '호스트 해제' : '호스트 되기'}
              </button>

              {isHost && (
                <>
                  <button
                    onClick={handleResetTimer}
                    className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium"
                  >
                    타이머 리셋 (10분)
                  </button>

                  <button
                    onClick={handleModeChange}
                    className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded font-medium"
                  >
                    모드 변경 ({isPresentationActive ? '주제 읽기' : '발표'}로)
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 하단 - 사용법 설명 */}
      <div className="mt-8 bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">사용법</h3>
        <div className="text-sm space-y-2 text-gray-600">
          <p>1. 여러 브라우저 탭에서 이 페이지를 열어보세요</p>
          <p>2. 한 탭에서 "호스트 되기"를 클릭하세요</p>
          <p>3. 호스트가 타이머를 조작하면 다른 탭들도 동기화됩니다</p>
          <p>4. localStorage를 통한 브라우저 탭 간 통신을 시뮬레이션합니다</p>
        </div>
      </div>
    </div>
  );
};

export default TimerSyncDemo;
