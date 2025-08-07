// components/RoomWaiting2.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { AuthUtils } from '../../utils/authUtils';
import { useMediaStore } from '../../stores/useMediaStore';
import { useWebRTC } from '../../hooks/useWebRTC';
import { RoomAPIService } from '../../services/RoomAPIServices';
import { VideoGrid } from '../../components/layout/videos/VideoGrid';
import { LocalVideo } from '../../components/layout/videos/LocalVideo';
import { RoomHeader } from '../../components/layout/videos/RoomHeader';
import { LoadingScreen } from '../Loading';
import { ErrorScreen } from '../Error';
import { theme } from '../../styles/theme';
import { useMediaControl } from '../../hooks/useMediaControl';
import { DebugPanel } from '../../components/DebugPanel';

interface DecodedToken {
  sub: string;
  exp: number;
  iat: number;
}

const RoomWaiting2: React.FC = () => {
  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId: string }>();

  // 상태 관리
  const [participants, setParticipants] = useState<string[]>([]);
  const [myKey, setMyKey] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timer, setTimer] = useState('00:00');
  const [showDebug, setShowDebug] = useState(true);
  const [streamInitialized, setStreamInitialized] = useState(false);

  // 미디어 관리
  const { localStreamRef, cleanUpStream, initializeStream } = useMediaStore();

  // 미디어 컨트롤 훅
  const { isMicOn, isVideoOn, toggleMic, toggleVideo } = useMediaControl({
    localStream: localStreamRef.current,
  });

  // WebRTC 연결 (디버그 정보 포함)
  const { remoteStreams, connectionStatus, debugInfo, disconnect, reconnect } =
    useWebRTC({
      roomId: roomId || '',
      myKey,
      participants,
      localStream: localStreamRef.current,
    });

  // 미디어 스트림 초기화 (컴포넌트 마운트 시 즉시)
  useEffect(() => {
    const setupStream = async () => {
      try {
        console.log('Initializing media stream...');
        await initializeStream();
        setStreamInitialized(true);
        console.log('Media stream initialized successfully');
      } catch (error) {
        console.error('Failed to initialize media stream:', error);
        setError('카메라/마이크 접근 권한이 필요합니다.');
      }
    };

    setupStream();

    // Cleanup
    return () => {
      cleanUpStream();
    };
  }, []); // 빈 dependency로 한 번만 실행

  // 초기화
  useEffect(() => {
    const initialize = async () => {
      console.log('=== RoomWaiting2 Initialization Started ===');
      console.log('Room ID:', roomId);
      console.log('Stream initialized:', streamInitialized);

      try {
        // 토큰 검증 및 사용자 ID 추출
        const token = AuthUtils.getAccessToken();
        console.log('Token exists:', !!token);

        if (!token) {
          setError('로그인이 필요합니다.');
          return;
        }

        const decodedToken = jwtDecode<DecodedToken>(token);
        console.log('Decoded token:', decodedToken);
        setMyKey(decodedToken.sub);

        // 미디어 스트림 상태 확인
        console.log('Local stream exists:', !!localStreamRef.current);
        if (localStreamRef.current) {
          const tracks = localStreamRef.current.getTracks();
          console.log(
            'Media tracks:',
            tracks.map((t) => `${t.kind}: ${t.enabled}`),
          );
        }

        // 방 정보 가져오기
        if (roomId) {
          console.log('Fetching room info for:', roomId);
          const roomInfo = await RoomAPIService.fetchRoomInfo(roomId);
          console.log('Room info received:', roomInfo);
          setParticipants(roomInfo.participantIds || []);
        }
      } catch (err: any) {
        console.error('Initialization error:', err);
        setError(err.message || '초기화 중 오류가 발생했습니다.');
      } finally {
        setLoading(false);
        console.log('=== RoomWaiting2 Initialization Completed ===');
      }
    };

    // 스트림이 초기화된 후에만 나머지 초기화 진행
    if (streamInitialized) {
      initialize();
    }
  }, [roomId, streamInitialized, localStreamRef, initializeStream]);

  // 타이머 업데이트
  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const minutes = Math.floor(elapsed / 60);
      const seconds = elapsed % 60;
      setTimer(
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // 방 나가기
  const handleExit = useCallback(async () => {
    console.log('Exiting room...');
    disconnect();
    cleanUpStream();

    if (roomId) {
      try {
        await RoomAPIService.leaveRoom(roomId);
      } catch (err) {
        console.error('Failed to leave room:', err);
      }
    }

    navigate('/mypage');
  }, [disconnect, cleanUpStream, navigate, roomId]);

  // 수동 재연결
  const handleReconnect = useCallback(async () => {
    console.log('Manual reconnection triggered');

    // 스트림이 없으면 먼저 초기화
    if (!localStreamRef.current) {
      console.log('Stream not found, initializing...');
      try {
        await initializeStream();
        console.log('Stream initialized, now reconnecting...');
      } catch (error) {
        console.error('Failed to initialize stream:', error);
        setError('미디어 스트림 초기화 실패');
        return;
      }
    }

    reconnect();
  }, [reconnect, localStreamRef, initializeStream]);

  // 키보드 단축키
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // D 키: 디버그 패널 토글
      if (e.key === 'd' && !e.ctrlKey && !e.metaKey) {
        setShowDebug((prev) => !prev);
      }
      // R 키: 재연결
      if (e.key === 'r' && !e.ctrlKey && !e.metaKey) {
        handleReconnect();
      }
      // ESC: 나가기
      if (e.key === 'Escape') {
        handleExit();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleReconnect, handleExit]);

  // 로딩 화면 (스트림 초기화 중이거나 기타 로딩 중)
  if (loading || !streamInitialized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
        <LoadingScreen />
        {!streamInitialized && (
          <div className="mt-4 text-yellow-400">
            카메라/마이크 접근 권한을 요청 중입니다...
          </div>
        )}
      </div>
    );
  }

  // 에러 화면
  if (error) {
    return <ErrorScreen error={error} onBack={() => navigate('/mypage')} />;
  }

  // 메인 렌더링
  return (
    <div
      className={`min-h-screen w-full bg-${theme.myBlack} text-${theme.myWhite} flex flex-col px-6 md:px-32`}
    >
      <RoomHeader timer={timer} onExit={handleExit} />

      {/* 연결 상태 표시 */}
      <div className={`fixed top-20 left-5 text-sm z-10`}>
        <div className="text-xs text-gray-400 mt-1">
          스트림: {localStreamRef.current ? '활성' : '비활성'}
        </div>
        <button
          onClick={handleReconnect}
          className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
        >
          재연결 (R)
        </button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        {/* 헤더 공간 */}
      </div>

      <div className="flex flex-col lg:flex-row flex-1 min-w-[360px]">
        <VideoGrid
          remoteStreams={remoteStreams}
          myKey={myKey}
          participants={participants}
        />

        <LocalVideo
          localStream={localStreamRef.current}
          onToggleMic={toggleMic}
          onToggleVideo={toggleVideo}
          isMicOn={isMicOn}
          isVideoOn={isVideoOn}
        />
      </div>

      {/* 디버그 패널 */}
      {showDebug && (
        <DebugPanel
          debugInfo={debugInfo}
          connectionStatus={connectionStatus}
          participants={participants}
          myKey={myKey}
          remoteStreamsCount={remoteStreams.size}
        />
      )}

      {/* 단축키 안내 */}
      <div className="fixed bottom-5 left-5 text-xs text-gray-500">
        <div>D: 디버그 패널 | R: 재연결 | ESC: 나가기</div>
      </div>
    </div>
  );
};

export default RoomWaiting2;
