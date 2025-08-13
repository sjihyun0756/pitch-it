import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { AuthUtils } from '../../utils/authUtils';
import { useMediaStore } from '../../stores/useMediaStore';
import { useWebRTC } from '../../hooks/useWebRTC';
import { useTimer } from '../../hooks/useTimer';
import { useTimerStore } from '../../stores/useTimerStore';
import { VideoGrid } from '../../components/layout/videos/VideoGrid';
import { LocalVideo } from '../../components/layout/videos/LocalVideo';
import { RoomHeader } from '../../components/layout/videos/RoomHeader';
import { ErrorScreen } from '../Error';
import { theme } from '../../styles/theme';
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
  const location = useLocation();

  const [participants, setParticipants] = useState<string[]>([]);
  const [myKey, setMyKey] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subjectResult, setSubjectResult] = useState<SubjectResult | null>(null);
  const [order, setOrder] = useState<number[]>([]);

  const [streamInitialized, setStreamInitialized] = useState(false);

  // 타이머 store 사용
  const {
    setRoomId,
    setMeetingStartedAt,
    resetTimer,
    clearAllData,
    meetingStartedAt,
  } = useTimerStore();

  // 타이머 hook 사용 (동기화 지원)
  const {
    countdown,
    currentSpeakerIndex,
    isPresentationActive,
    meetingCompleted,
    restoreTimerState,
    initializeTimer,
    // timerSyncService,
  } = useTimer(order, roomId || '', myKey, true); // 첫 번째 입장자가 호스트

  const { localStreamRef, cleanUpStream, initializeStream } = useMediaStore();

  const { remoteStreams, disconnect, reconnect, connectedParticipants } =
    useWebRTC({
      roomId: roomId || '',
      myKey,
      participants,
      localStream: localStreamRef.current,
    });

  // 연결된 참여자 목록 (함수 호출)
  const connectedParticipantsList = connectedParticipants;

  // 1. 카메라/마이크 권한 및 스트림 초기화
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

  // 2. 초기 데이터 로드 + location.state에서 roomInfo 받아서 설정 (API 호출 생략)
  useEffect(() => {
    if (!streamInitialized) return;

    if (!location.state || !location.state.roomInfo || !location.state.meetingStartedAt) {
      setError('주제 정보가 존재하지 않습니다. 대기실에서 입장해 주세요.');
      setLoading(false);
      return;
    }

    const roomInfo = location.state.roomInfo;

    setSubjectResult({
      situation: roomInfo.situation,
      requirements: roomInfo.requirements,
      question: roomInfo.question,
    });

    if (roomInfo.participantIds) {
      setParticipants(roomInfo.participantIds.map((id: number | string) => String(id)));
    }

    // order 정보 가져오기
    const fetchOrder = async () => {
      try {
        const response = await apiController.get(`/reservations/order/${roomId}`);
        if (response.data.isSuccess) {
          setOrder(response.data.result.order);
        } else {
          console.warn('Order 정보를 가져올 수 없습니다:', response.data.message);
          setOrder([]); // 빈 배열로 설정
        }
      } catch (error) {
        console.error('Order 정보 가져오기 실패:', error);
        setOrder([]); // 에러 시에도 빈 배열로 설정
      }
    };

    fetchOrder();

    // 타이머 초기화
    if (roomId) {
      console.log('타이머 초기화 시작 - roomId:', roomId);
      
      // 다른 방으로 이동하는 경우에만 기존 상태 초기화
      const currentRoomId = useTimerStore.getState().roomId;
      if (currentRoomId && currentRoomId !== roomId) {
        console.log('다른 방으로 이동 - 기존 상태 초기화');
        clearAllData();
      }
      
      setRoomId(roomId);
      setMeetingStartedAt(location.state.meetingStartedAt);
      
      // order 정보를 가져온 후 타이머 초기화
      setTimeout(() => {
        console.log('타이머 초기화 실행');
        initializeTimer(roomId, location.state.meetingStartedAt);
      }, 300); // order 정보를 가져올 시간을 주기 위해 300ms 지연
    }

    // 토큰에서 내 키(sub) 추출
    const token = AuthUtils.getAccessToken();
    if (!token) {
      setError('로그인이 필요합니다.');
      setLoading(false);
      return;
    }
    try {
      const decodedToken = jwtDecode<DecodedToken>(token);
      setMyKey(decodedToken.sub);
    } catch {
      setError('토큰 디코딩 오류');
    }

    setLoading(false);
  }, [streamInitialized, location.state, roomId, setRoomId, setMeetingStartedAt, initializeTimer, order.length, restoreTimerState, clearAllData]);

  // 3. 새로고침 시 타이머 상태 복원
  useEffect(() => {
    if (!loading && meetingStartedAt && roomId && order.length > 0) {
      console.log('새로고침 시 타이머 상태 복원 시도');
      console.log('현재 상태 - countdown:', countdown, 'isPresentationActive:', isPresentationActive);
      
      // 새로고침 감지: countdown이 600이면 초기 상태로 간주
      if (countdown === 600) {
        console.log('새로고침 감지 - 타이머 상태 복원');
        setTimeout(() => {
          restoreTimerState();
        }, 100);
      } else {
        console.log('기존 타이머 상태 유지 - countdown:', countdown);
      }
    }
  }, [loading, meetingStartedAt, roomId, order.length, restoreTimerState, countdown]);

  // 5. 시간 포맷 함수
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // 6. Order 관련 유틸리티 함수들
  const getCurrentSpeaker = useCallback(() => {
    if (order.length === 0 || currentSpeakerIndex >= order.length) return null;
    return order[currentSpeakerIndex];
  }, [order, currentSpeakerIndex]);

  // 7. 재연결 함수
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

  // 8. 종료 함수
  const handleExit = useCallback(() => {
    resetTimer(); // 타이머 상태 초기화
    disconnect();
    cleanUpStream();
    navigate('/mypage');
  }, [disconnect, cleanUpStream, navigate, resetTimer]);

  if (loading || !streamInitialized) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center ${theme.myBlack} ${theme.myWhite}`}
      >
        <Loading />
        {!streamInitialized && (
          <div className={`mt-4 ${theme.primary}`}>카메라/마이크 접근 권한을 요청 중입니다...</div>
        )}
      </div>
    );
  }

  if (error) {
    return <ErrorScreen error={error} onBack={() => navigate('/mypage')} />;
  }

  return (
    <div className={`min-h-screen w-full ${theme.myBlack} ${theme.myWhite} flex flex-col px-6 md:px-32`}>
             {/* subjectResult는 발표 모드가 시작되기 전까지 표시 (회의 완료 시에는 숨김) */}
       {subjectResult && !isPresentationActive && !meetingCompleted && (
         <section
           className={`min-h-screen flex flex-col items-center justify-center px-8 mt-4 rounded-md text-center ${theme.myWhite} ${theme.myBlack}`}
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
                 .filter((line) => line.trim() !== '')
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

                           <div className="fixed top-20 left-5 text-sm z-10 bg-black bg-opacity-80 p-3 rounded-lg text-white">
          <div className="text-xs text-gray-300 mb-2">
            <strong>디버깅 정보</strong>
          </div>
          <div className="text-xs text-gray-400 mb-1">
            내 ID: {myKey}
          </div>
          <div className="text-xs text-gray-400 mb-1">
            전체 참여자: {participants.length}명
          </div>
          <div className="text-xs text-gray-400 mb-1">
            연결된 참여자: {connectedParticipantsList.length}명
          </div>
          <div className="text-xs text-gray-400 mb-1">
            원격 스트림: {remoteStreams.size}개
          </div>
          <div className="text-xs text-gray-400 mb-1">
            로컬 스트림: {localStreamRef.current ? '활성' : '비활성'}
          </div>
          <div className="text-xs text-gray-400 mb-1">
            현재 발표자: {getCurrentSpeaker() || '없음'}
          </div>
          <div className="text-xs text-gray-400 mb-1">
            발표 완료: {meetingCompleted ? '예' : '아니오'}
          </div>
          <div className="text-xs text-gray-400 mb-2">
            Order: [{order.join(', ')}]
          </div>
          <button
            onClick={handleReconnect}
            className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
          >
            재연결 (R)
          </button>
        </div>

                                                                                                                                                                                                                                                                                                                                                                                                                                                               {/* 발표 중일 때 비디오 화면 표시 */}
                    {isPresentationActive && (
              <div className="w-full h-[calc(100vh-80px)] flex flex-col lg:flex-row gap-4 p-4">
                {/* 발표 준비 중일 때 메시지를 비디오 위쪽에 표시 */}
                {countdown > 0 && (
                  <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-10 p-4 rounded-lg text-center text-white bg-black bg-opacity-70">
                    <h2 className="text-lg font-bold mb-1">
                      {getCurrentSpeaker() === Number(myKey) ? '당신의 발표 차례입니다!' : `${getCurrentSpeaker()}번 사용자의 발표 차례입니다.`}
                    </h2>
                  </div>
                )}
                
                {/* 메인 비디오 영역 - 화면 비율에 맞게 최대치 설정 */}
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-full max-w-[1200px] max-h-[800px] bg-black rounded-lg flex items-center justify-center">
                    <div className="w-full aspect-video max-w-[1200px] max-h-[800px]">
                      {getCurrentSpeaker() === Number(myKey) ? (
                        // 내가 발표자인 경우 로컬 비디오를 메인으로 표시
                        <LocalVideo
                          localStream={localStreamRef.current}
                          className="w-full h-full object-contain rounded-lg"
                          userId={`나 (${myKey})`}
                          isCurrentSpeaker={true}
                        />
                      ) : (
                        // 다른 사용자가 발표자인 경우 해당 사용자의 비디오를 메인으로 표시
                        <video
                          ref={(el) => {
                            if (el && getCurrentSpeaker()) {
                              const speakerId = getCurrentSpeaker()?.toString();
                              const stream = remoteStreams.get(speakerId || '');
                              if (stream) {
                                el.srcObject = stream;
                              }
                            }
                          }}
                          autoPlay
                          playsInline
                          muted={false}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      )}
                    </div>
                    {getCurrentSpeaker() && (
                      <div className="absolute top-4 left-4 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg">
                        🎤 발표자 {getCurrentSpeaker()}번
                      </div>
                    )}
                  </div>
                </div>

                {/* 참여자 비디오 그리드 */}
                <div className="w-full lg:w-80 flex-shrink-0">
                  <VideoGrid
                    remoteStreams={remoteStreams}
                    myKey={myKey}
                    participants={connectedParticipantsList}
                    currentSpeakerId={getCurrentSpeaker()}
                    isPresentationActive={isPresentationActive}
                    excludeCurrentSpeaker={true}
                  />
                </div>
              </div>
            )}

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               {/* countdown이 0이고 발표가 시작되지 않았을 때만 기존 화면 표시 */}
                       {countdown === 0 && !isPresentationActive && !meetingCompleted && (
                <div className="w-full h-[calc(100vh-80px)] flex flex-col lg:flex-row gap-4 p-4">
                  {/* 내 메인 비디오 - 화면 비율에 맞게 최대치 설정 */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="w-full max-w-[1200px] max-h-[800px] bg-black rounded-lg flex items-center justify-center">
                      <div className="w-full aspect-video max-w-[1200px] max-h-[800px]">
                        <LocalVideo
                          localStream={localStreamRef.current}
                          userId={`나 (${myKey})`}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 참여자 비디오 그리드 */}
                  <div className="w-full lg:w-80 flex-shrink-0">
                    <VideoGrid
                      remoteStreams={remoteStreams}
                      myKey={myKey}
                      participants={connectedParticipantsList}
                      currentSpeakerId={null}
                      isPresentationActive={false}
                      excludeCurrentSpeaker={false}
                    />
                  </div>
                </div>
              )}

        {/* 발표 완료 후 화면 */}
        {meetingCompleted && (
          <div className="min-h-screen flex flex-col items-center justify-center px-8 mt-4 rounded-md text-center border-2 border-green-500 bg-green-500 bg-opacity-10 text-white">
            <div className="text-6xl mb-6">🎉</div>
            <h1 className="text-3xl font-bold mb-4 text-green-400">모든 발표가 완료되었습니다!</h1>
            <p className="text-xl mb-6">수고하셨습니다.</p>
            <div className="text-lg text-gray-300">
              <p>• 주제 읽기: 10분</p>
              <p>• 발표 시간: {order.length}명 × 5분</p>
              <p>• 총 소요 시간: {10 + (order.length * 5)}분</p>
            </div>
            <button
              onClick={handleExit}
              className="mt-8 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
            >
              회의실 나가기
            </button>
          </div>
        )}


    </div>
  );
};

export default RoomMeeting;