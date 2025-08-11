// hooks/useWebRTC.ts - 디버깅 강화 버전
import { useEffect, useRef, useState, useCallback } from 'react';
import { WebRTCService } from '../services/WebRTCService';
import { StompService } from '../services/StompService';
import { AuthUtils } from '../utils/authUtils';
import { wsUrl } from '../types/interfaces/api';

interface UseWebRTCProps {
  roomId: string;
  myKey: string;
  participants: string[];
  localStream: MediaStream | null;
}

export const useWebRTC = ({
  roomId,
  myKey,
  participants,
  localStream,
}: UseWebRTCProps) => {
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(
    new Map(),
  );
  const [connectionStatus, setConnectionStatus] = useState<
    'connecting' | 'connected' | 'failed'
  >('connecting');
  const [debugInfo, setDebugInfo] = useState<string[]>([]);

  const webRTCService = useRef(new WebRTCService());
  const stompService = useRef(new StompService());
  const isInitialized = useRef(false);

  // 디버그 로그 추가
  const addDebugLog = useCallback((message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    // console.log(`[WebRTC Debug ${timestamp}] ${message}`);
    setDebugInfo((prev) => [...prev, `${timestamp}: ${message}`]);
  }, []);

  // ICE Candidate 전송
  const sendIceCandidate = useCallback(
    (targetKey: string, candidate: RTCIceCandidate) => {
      addDebugLog(`Sending ICE candidate to ${targetKey}`);
      stompService.current.publish(
        `/app/peer/iceCandidate/${targetKey}/${roomId}`,
        {
          sender: myKey,
          type: 'candidate',
          data: candidate,
        },
      );
    },
    [myKey, roomId, addDebugLog],
  );

  // 원격 스트림 처리
  const handleRemoteStream = useCallback(
    (targetKey: string, stream: MediaStream) => {
      addDebugLog(`Received remote stream from ${targetKey}`);
      setRemoteStreams((prev) => {
        const newMap = new Map(prev);
        newMap.set(targetKey, stream);
        return newMap;
      });
    },
    [addDebugLog],
  );

  // Offer 생성 및 전송
  const createAndSendOffer = useCallback(
    async (targetKey: string) => {
      if (!localStream) {
        addDebugLog(`ERROR: Cannot create offer - no local stream`);
        return;
      }

      try {
        addDebugLog(`Creating peer connection for ${targetKey}`);
        const pc = webRTCService.current.createPeerConnection(
          targetKey,
          localStream,
          (candidate) => sendIceCandidate(targetKey, candidate),
          (stream) => handleRemoteStream(targetKey, stream),
        );

        addDebugLog(`Creating offer for ${targetKey}`);
        const offer = await webRTCService.current.createOffer(pc);

        addDebugLog(`Sending offer to ${targetKey}`);
        stompService.current.publish(`/app/peer/offer/${targetKey}/${roomId}`, {
          sender: myKey,
          type: 'offer',
          data: offer,
        });
      } catch (error) {
        addDebugLog(`ERROR creating offer for ${targetKey}: ${error}`);
        // console.error('Offer creation error:', error);
      }
    },
    [
      localStream,
      myKey,
      roomId,
      sendIceCandidate,
      handleRemoteStream,
      addDebugLog,
    ],
  );

  // Offer 처리
  const handleOffer = useCallback(
    async (message: any) => {
      if (!localStream) {
        addDebugLog(`ERROR: Cannot handle offer - no local stream`);
        return;
      }

      try {
        addDebugLog(`Received offer from ${message.sender}`);

        const answer = await webRTCService.current.handleRemoteOffer(
          message.sender,
          message.data,
          localStream,
          (candidate) => sendIceCandidate(message.sender, candidate),
          (stream) => handleRemoteStream(message.sender, stream),
        );

        addDebugLog(`Sending answer to ${message.sender}`);
        stompService.current.publish(
          `/app/peer/answer/${message.sender}/${roomId}`,
          {
            sender: myKey,
            type: 'answer',
            data: answer,
          },
        );
      } catch (error) {
        addDebugLog(`ERROR handling offer from ${message.sender}: ${error}`);
        // console.error('Offer handling error:', error);
      }
    },
    [
      localStream,
      myKey,
      roomId,
      sendIceCandidate,
      handleRemoteStream,
      addDebugLog,
    ],
  );

  // Answer 처리
  const handleAnswer = useCallback(
    async (message: any) => {
      try {
        addDebugLog(`Received answer from ${message.sender}`);
        await webRTCService.current.handleRemoteAnswer(
          message.sender,
          message.data,
        );
        addDebugLog(`Answer processed from ${message.sender}`);

        // Answer를 받으면 연결 성공으로 간주
        setConnectionStatus('connected');
      } catch (error) {
        addDebugLog(`ERROR handling answer from ${message.sender}: ${error}`);
        // console.error('Answer handling error:', error);
      }
    },
    [addDebugLog],
  );

  // ICE Candidate 처리
  const handleIceCandidate = useCallback(
    async (message: any) => {
      try {
        addDebugLog(`Received ICE candidate from ${message.sender}`);
        await webRTCService.current.addIceCandidate(
          message.sender,
          message.data,
        );
      } catch (error) {
        addDebugLog(
          `ERROR handling ICE candidate from ${message.sender}: ${error}`,
        );
        // console.error('ICE candidate error:', error);
      }
    },
    [addDebugLog],
  );

  // WebSocket 연결 및 구독 설정
  const connectWebSocket = useCallback(() => {
    const token = AuthUtils.getAccessToken();
    if (!token) {
      addDebugLog('ERROR: No access token');
      setConnectionStatus('failed');
      return;
    }

    addDebugLog('Connecting to WebSocket...');
    stompService.current.connect({
      brokerURL: wsUrl,
      accessToken: token,
      onConnect: () => {
        addDebugLog('WebSocket connected successfully');

        // 구독 설정
        const offerChannel = `/topic/peer/offer/${myKey}/${roomId}`;
        const answerChannel = `/topic/peer/answer/${myKey}/${roomId}`;
        const iceCandidateChannel = `/topic/peer/iceCandidate/${myKey}/${roomId}`;

        addDebugLog(`Subscribing to: ${offerChannel}`);
        stompService.current.subscribe(offerChannel, handleOffer);

        addDebugLog(`Subscribing to: ${answerChannel}`);
        stompService.current.subscribe(answerChannel, handleAnswer);

        addDebugLog(`Subscribing to: ${iceCandidateChannel}`);
        stompService.current.subscribe(iceCandidateChannel, handleIceCandidate);

        // 다른 참가자들과 연결 시작
        const otherParticipants = participants.filter(
          (id) => id.toString() !== myKey.toString(),
        );

        addDebugLog(
          `Found ${otherParticipants.length} other participants: ${otherParticipants.join(', ')}`,
        );

        if (otherParticipants.length === 0) {
          addDebugLog('No other participants to connect to');
          setConnectionStatus('connected'); // 혼자일 때도 연결됨으로 표시
        } else {
          otherParticipants.forEach((participantId) => {
            addDebugLog(`Initiating connection to ${participantId}`);
            createAndSendOffer(participantId.toString());
          });
        }
      },
      onError: (error) => {
        addDebugLog(`WebSocket connection error: ${error}`);
        setConnectionStatus('failed');
      },
    });
  }, [
    myKey,
    roomId,
    participants,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    createAndSendOffer,
    addDebugLog,
  ]);

  // 초기 연결
  useEffect(() => {
    // 중복 실행 방지
    if (isInitialized.current) {
      addDebugLog('Already initialized, skipping...');
      return;
    }

    addDebugLog(
      `Initialization check - participants: ${participants.length}, localStream: ${!!localStream}, myKey: ${myKey}`,
    );

    if (participants.length > 0 && localStream && myKey) {
      addDebugLog('All conditions met, starting connection...');
      isInitialized.current = true;
      connectWebSocket();
    } else {
      const missing = [];
      if (participants.length === 0) missing.push('participants');
      if (!localStream) missing.push('localStream');
      if (!myKey) missing.push('myKey');
      addDebugLog(`Waiting for: ${missing.join(', ')}`);
    }

    return () => {
      if (isInitialized.current) {
        addDebugLog('Cleaning up connections...');
        webRTCService.current.closeAllConnections();
        stompService.current.disconnect();
        isInitialized.current = false;
      }
    };
  }, [participants, localStream, myKey, connectWebSocket, addDebugLog]);

  const reconnect = useCallback(() => {
    addDebugLog('Manual reconnection requested');
    isInitialized.current = false;
    webRTCService.current.closeAllConnections();
    stompService.current.disconnect();
    setConnectionStatus('connecting');
    setTimeout(() => {
      connectWebSocket();
    }, 1000);
  }, [connectWebSocket, addDebugLog]);

  return {
    remoteStreams,
    connectionStatus,
    debugInfo,
    disconnect: () => {
      addDebugLog('Disconnecting...');
      webRTCService.current.closeAllConnections();
      stompService.current.disconnect();
    },
    reconnect,
  };
};
