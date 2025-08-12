// components/RoomMeeting.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { AuthUtils } from '../../utils/authUtils';
import { useMediaStore } from '../../stores/useMediaStore';
import { useWebRTC } from '../../hooks/useWebRTC';
import { VideoGrid } from '../../components/layout/videos/VideoGrid';
import { LocalVideo } from '../../components/layout/videos/LocalVideo';
import { RoomHeader } from '../../components/layout/videos/RoomHeader';
import { ErrorScreen } from '../Error';
import { theme } from '../../styles/theme';
import { useMediaControl } from '../../hooks/useMediaControl';
import { DebugPanel } from '../../components/DebugPanel';
import Loading from '../Loading';
import apiController from '../../api/apiController';

interface DecodedToken {
  sub: string;
  exp: number;
  iat: number;
}

interface SubjectResult {
  situation: string;
  requirements: string;
  question: string;
}

const RoomMeeting: React.FC = () => {
  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId: string }>();

  const [participants, setParticipants] = useState<string[]>([]);
  const [myKey, setMyKey] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [subjectResult, setSubjectResult] = useState<SubjectResult | null>(null);

  const [countdown, setCountdown] = useState(600);

  const [showDebug] = useState(true);
  const [streamInitialized, setStreamInitialized] = useState(false);

  const { localStreamRef, cleanUpStream, initializeStream } = useMediaStore();

  const { isMicOn, isVideoOn, toggleMic, toggleVideo } = useMediaControl({
    localStream: localStreamRef.current,
  });

  const { remoteStreams, connectionStatus, debugInfo, disconnect, reconnect } =
    useWebRTC({
      roomId: roomId || '',
      myKey,
      participants,
      localStream: localStreamRef.current,
    });

  useEffect(() => {
    const setupStream = async () => {
      try {
        await initializeStream();
        setStreamInitialized(true);
      } catch (error) {
        setError('카메라/마이크 접근 권한이 필요합니다.');
      }
    };

    setupStream();

    return () => {
      cleanUpStream();
    };
  }, []);

  useEffect(() => {
    const initialize = async () => {
      try {
        const token = AuthUtils.getAccessToken();
        if (!token) {
          setError('로그인이 필요합니다.');
          return;
        }
        const decodedToken = jwtDecode<DecodedToken>(token);
        setMyKey(decodedToken.sub);

        if (roomId) {
          const roomInfo = (await apiController.get(`/reservations/detail/${roomId}`)).data.result;
          setParticipants(roomInfo.participants || []);

          const postData = {
            job: roomInfo.jobCategory,
            mode: roomInfo.modeType,
          };

          const response = await apiController.post('/subject', postData);

          if (response.data.isSuccess) {
            setSubjectResult(response.data.result);
          } else {
            setError('주제 정보를 불러오는데 실패했습니다.');
          }
        }
      } catch (err: any) {
        setError(err.message || '초기화 중 오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };

    if (streamInitialized) {
      initialize();
    }
  }, [roomId, streamInitialized]);

  useEffect(() => {
    if (loading) return;
    if (countdown <= 0) return;

    const timerId = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [countdown, loading]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleReconnect = useCallback(async () => {
    if (!localStreamRef.current) {
      try {
        await initializeStream();
      } catch (error) {
        setError('미디어 스트림 초기화 실패');
        return;
      }
    }
    reconnect();
  }, [reconnect, localStreamRef, initializeStream]);

  const handleExit = useCallback(() => {
    disconnect();
    cleanUpStream();
    navigate('/mypage');
  }, [disconnect, cleanUpStream, navigate]);

  if (loading || !streamInitialized) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center ${theme.myBlack} ${theme.myWhite}`}>
        <Loading />
        {!streamInitialized && (
          <div className={`mt-4 ${theme.primary}`}>
            카메라/마이크 접근 권한을 요청 중입니다...
          </div>
        )}
      </div>
    );
  }

  if (error) {
    return <ErrorScreen error={error} onBack={() => navigate('/mypage')} />;
  }

  return (
    <div className={`min-h-screen w-full ${theme.myBlack} ${theme.myWhite} flex flex-col px-6 md:px-32`}>
      {/* subjectResult는 countdown > 0 일 때만 표시 */}
      {subjectResult && countdown > 0 && (
        <section
          className={`min-h-screen flex flex-col items-center justify-center px-8 mt-4 rounded-md text-center border-2 border-${theme.primary} ${theme.myWhite} ${theme.myBlack}`}
        >
          <div className="text-xl">
            <strong className={`text-${theme.primary}`}>문제 </strong>
            <p className={`mb-4 text-lg ${theme.myWhite}`}>{subjectResult.question}</p>
          </div>  
          <div className="text-xl">
            <strong className={`text-${theme.primary}`}>상황 </strong>
            <p className={`mb-4 text-lg ${theme.myWhite}`}>{subjectResult.situation}</p>
          </div>
          <div className="text-xl">
            <strong className={`text-${theme.primary} block mb-2`}>제약조건</strong>
            <ul className="list-decimal list-inside space-y-2 text-left">
              {subjectResult.requirements
                .split('\n')
                .filter(line => line.trim() !== '')
                .map((line, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {line.replace(/^조건\d+:\s*/, '')}
                  </li>
                ))}
            </ul>
          </div>        
        </section>
      )}

      <RoomHeader timer={formatTime(countdown)} onExit={handleExit} />

      <div className="fixed top-20 left-5 text-sm z-10">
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

      {countdown < 0 && (
        <div className="flex flex-col lg:flex-row flex-1 min-w-[360px] gap-4">
          <VideoGrid remoteStreams={remoteStreams} myKey={myKey} participants={participants} />
          <LocalVideo
            localStream={localStreamRef.current}
            onToggleMic={toggleMic}
            onToggleVideo={toggleVideo}
            isMicOn={isMicOn}
            isVideoOn={isVideoOn}
          />
        </div>
      )}

      {countdown === 0 && (
        <div className="text-center mt-10 text-2xl font-semibold">
          PT 공개 시간이 종료되었습니다.
        </div>
      )}

      {showDebug && (
        <DebugPanel
          debugInfo={debugInfo}
          connectionStatus={connectionStatus}
          participants={participants}
          myKey={myKey}
          remoteStreamsCount={remoteStreams.size}
        />
      )}
    </div>
  );
};

export default RoomMeeting;
