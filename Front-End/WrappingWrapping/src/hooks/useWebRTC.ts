// hooks/useWebRTC.ts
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

type ConnStatus = 'connecting' | 'connected' | 'failed';

export const useWebRTC = ({
  roomId,
  myKey,
  participants,
  localStream,
}: UseWebRTCProps) => {
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(
    new Map(),
  );
  const [connectionStatus, setConnectionStatus] =
    useState<ConnStatus>('connecting');
  const [debugInfo, setDebugInfo] = useState<string[]>([]);
  const [connectionStates, setConnectionStates] = useState<Map<string, string>>(
    new Map(),
  );

  const webRTCService = useRef(new WebRTCService());
  const stompService = useRef(new StompService());
  const isInitialized = useRef(false);

  // ICE 버퍼링용 상태
  const pcReadyForIce = useRef<Map<string, boolean>>(new Map());
  const pendingCandidates = useRef<Map<string, RTCIceCandidateInit[]>>(
    new Map(),
  );

  // ─────────────────────────────────────────────────────────────
  // 로그 먼저 선언(아래 훅에서 사용하므로 순서 중요)
  const addDebugLog = useCallback((message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setDebugInfo((prev) => [...prev, `${timestamp}: ${message}`]);
  }, []);
  // ─────────────────────────────────────────────────────────────

  // 연결 상태 업데이트
  const updateConnectionState = useCallback(
    (participantId: string, state: string) => {
      setConnectionStates((prev) => {
        const newMap = new Map(prev);
        newMap.set(participantId, state);
        return newMap;
      });
      addDebugLog(`Connection state ${participantId}: ${state}`);
    },
    [addDebugLog],
  );

  // ICE candidate 전송
  const sendIceCandidate = useCallback(
    (targetKey: string, candidate: RTCIceCandidate) => {
      addDebugLog(`📤 Sending ICE candidate to ${targetKey}`);

      // 안전한 직렬화
      const candidateData = {
        candidate: candidate.candidate,
        sdpMid: candidate.sdpMid,
        sdpMLineIndex: candidate.sdpMLineIndex,
        usernameFragment: candidate.usernameFragment,
      };

      const payload = {
        sender: myKey,
        type: 'candidate',
        data: candidateData,
      };

      stompService.current.publish(
        `/app/peer/iceCandidate/${targetKey}/${roomId}`,
        payload,
      );
    },
    [myKey, roomId, addDebugLog],
  );

  // 원격 스트림 처리
  const handleRemoteStream = useCallback(
    (targetKey: string, stream: MediaStream) => {
      addDebugLog(`📥 Received remote stream from ${targetKey}`);
      setRemoteStreams((prev) => {
        const newMap = new Map(prev);
        newMap.set(targetKey, stream);
        return newMap;
      });
      updateConnectionState(targetKey, 'media-connected');
    },
    [addDebugLog, updateConnectionState],
  );

  // ICE 버퍼 배출
  const markReadyAndDrain = useCallback(
    (peerId: string) => {
      pcReadyForIce.current.set(peerId, true);
      const q = pendingCandidates.current.get(peerId) ?? [];
      if (q.length > 0) {
        addDebugLog(`🧊 Draining ${q.length} pending ICE for ${peerId}`);
      }
      q.forEach((c) => {
        webRTCService.current.addIceCandidate(peerId, c);
      });
      pendingCandidates.current.set(peerId, []);
    },
    [addDebugLog],
  );

  // Offer 생성 및 전송
  const createAndSendOffer = useCallback(
    async (targetKey: string) => {
      if (!localStream) {
        addDebugLog(
          `❌ ERROR: Cannot create offer to ${targetKey} - no local stream`,
        );
        return;
      }

      try {
        // 중복 연결 방지
        if (webRTCService.current.hasPeer(targetKey)) {
          addDebugLog(
            `⚠️ PeerConnection for ${targetKey} already exists. Skip.`,
          );
          return;
        }

        addDebugLog(`🚀 Creating offer for ${targetKey}`);
        updateConnectionState(targetKey, 'creating-offer');

        const pc = webRTCService.current.createPeerConnection(
          targetKey,
          localStream,
          (candidate) => sendIceCandidate(targetKey, candidate),
          (stream) => handleRemoteStream(targetKey, stream),
        );

        const offer = await webRTCService.current.createOffer(pc);

        addDebugLog(`📤 Sending offer to ${targetKey}`);
        stompService.current.publish(`/app/peer/offer/${targetKey}/${roomId}`, {
          sender: myKey,
          type: 'offer',
          data: offer,
        });

        updateConnectionState(targetKey, 'offer-sent');
      } catch (error) {
        addDebugLog(`❌ ERROR creating offer for ${targetKey}: ${error}`);
        updateConnectionState(targetKey, 'failed');
      }
    },
    [
      localStream,
      myKey,
      roomId,
      sendIceCandidate,
      handleRemoteStream,
      updateConnectionState,
      addDebugLog,
    ],
  );

  // Offer 처리
  const handleOffer = useCallback(
    async (message: any) => {
      if (!localStream) {
        addDebugLog(
          `❌ ERROR: Cannot handle offer from ${message?.sender} - no local stream`,
        );
        return;
      }

      try {
        addDebugLog(`📥 Received offer from ${message.sender}`);
        updateConnectionState(message.sender, 'processing-offer');

        const answer = await webRTCService.current.handleRemoteOffer(
          message.sender,
          message.data,
          localStream,
          (candidate) => sendIceCandidate(message.sender, candidate),
          (stream) => handleRemoteStream(message.sender, stream),
        );

        addDebugLog(`📤 Sending answer to ${message.sender}`);
        stompService.current.publish(
          `/app/peer/answer/${message.sender}/${roomId}`,
          { sender: myKey, type: 'answer', data: answer },
        );

        updateConnectionState(message.sender, 'answer-sent');

        // 원격 SDP 적용 완료 → ICE 배출
        markReadyAndDrain(message.sender);
      } catch (error) {
        addDebugLog(`❌ ERROR handling offer from ${message.sender}: ${error}`);
        updateConnectionState(message.sender, 'failed');
      }
    },
    [
      localStream,
      myKey,
      roomId,
      sendIceCandidate,
      handleRemoteStream,
      updateConnectionState,
      addDebugLog,
      markReadyAndDrain,
    ],
  );

  // Answer 처리
  const handleAnswer = useCallback(
    async (message: any) => {
      try {
        addDebugLog(`📥 Received answer from ${message.sender}`);
        await webRTCService.current.handleRemoteAnswer(
          message.sender,
          message.data,
        );

        updateConnectionState(message.sender, 'answer-processed');
        addDebugLog(`✅ WebRTC connection established with ${message.sender}`);

        // 원격 SDP 적용 완료 → ICE 배출
        markReadyAndDrain(message.sender);
      } catch (error) {
        addDebugLog(
          `❌ ERROR handling answer from ${message.sender}: ${error}`,
        );
        updateConnectionState(message.sender, 'failed');
      }
    },
    [updateConnectionState, addDebugLog, markReadyAndDrain],
  );

  // ICE Candidate 처리
  const handleIceCandidate = useCallback(
    async (message: any) => {
      try {
        addDebugLog(`📥 Received ICE candidate from ${message.sender}`);

        const ready = pcReadyForIce.current.get(message.sender);
        const candidateData = message.data;

        // 안전한 ICE candidate 객체 생성
        const iceCandidate: RTCIceCandidateInit = {
          candidate: candidateData.candidate,
          sdpMid: candidateData.sdpMid,
          sdpMLineIndex: candidateData.sdpMLineIndex,
          usernameFragment: candidateData.usernameFragment,
        };

        if (!ready) {
          const queue = pendingCandidates.current.get(message.sender) ?? [];
          queue.push(iceCandidate);
          pendingCandidates.current.set(message.sender, queue);
          addDebugLog(
            `🧺 Queued ICE for ${message.sender} (size=${queue.length})`,
          );
          return;
        }

        const success = await webRTCService.current.addIceCandidate(
          message.sender,
          iceCandidate,
        );
        if (success) {
          addDebugLog(`✅ ICE candidate added for ${message.sender}`);
        } else {
          addDebugLog(`⚠️ ICE candidate failed for ${message.sender}`);
        }
      } catch (error) {
        addDebugLog(
          `❌ ERROR handling ICE candidate from ${message.sender}: ${error}`,
        );
      }
    },
    [addDebugLog],
  );
  // 전체 연결 상태 체크
  const checkOverallConnectionStatus = useCallback(() => {
    const others = participants.filter(
      (id) => id.toString() !== myKey.toString(),
    );

    if (others.length === 0) {
      setConnectionStatus('connected');
      return;
    }

    const connectedCount = others.filter((pid) => {
      const state = connectionStates.get(pid.toString());
      return state === 'media-connected' || state === 'answer-processed';
    }).length;

    addDebugLog(
      `Connection check: ${connectedCount}/${others.length} connected`,
    );

    if (connectedCount === others.length) setConnectionStatus('connected');
    else if (connectedCount > 0) setConnectionStatus('connecting');
  }, [participants, myKey, connectionStates, addDebugLog]);

  useEffect(() => {
    checkOverallConnectionStatus();
  }, [connectionStates, checkOverallConnectionStatus]);

  // WebSocket 연결 및 구독 설정
  const connectWebSocket = useCallback(() => {
    const token = AuthUtils.getAccessToken();
    if (!token) {
      addDebugLog('❌ ERROR: No access token');
      setConnectionStatus('failed');
      return;
    }

    addDebugLog('🔌 Connecting to WebSocket...');
    stompService.current.connect({
      brokerURL: wsUrl,
      accessToken: token,
      onConnect: () => {
        addDebugLog('✅ WebSocket connected successfully');

        // 구독
        const offerChannel = `/topic/peer/offer/${myKey}/${roomId}`;
        const answerChannel = `/topic/peer/answer/${myKey}/${roomId}`;
        const iceCandidateChannel = `/topic/peer/iceCandidate/${myKey}/${roomId}`;

        addDebugLog(`📡 Subscribing: ${offerChannel}`);
        stompService.current.subscribe(offerChannel, handleOffer);

        addDebugLog(`📡 Subscribing: ${answerChannel}`);
        stompService.current.subscribe(answerChannel, handleAnswer);

        addDebugLog(`📡 Subscribing: ${iceCandidateChannel}`);
        stompService.current.subscribe(iceCandidateChannel, handleIceCandidate);

        // 다른 참가자 계산
        const others = participants.filter(
          (id) => id.toString() !== myKey.toString(),
        );
        addDebugLog(`👥 Participants: ${participants.join(', ')}`);
        addDebugLog(`🎯 Others: ${others.join(', ')}`);

        if (others.length === 0) {
          addDebugLog('ℹ️ No other participants to connect to');
          setConnectionStatus('connected');
        } else {
          // glare 방지: 큰 ID만 initiator. 숫자 실패 시 문자열 비교
          others.forEach((pid) => {
            const myNum = Number(myKey);
            const peerNum = Number(pid);

            const isNum = Number.isFinite(myNum) && Number.isFinite(peerNum);
            const iAmInitiator = isNum
              ? myNum > peerNum
              : String(myKey) > String(pid);

            if (iAmInitiator) {
              addDebugLog(`🚀 Initiator → create offer to ${pid}`);
              // 경합 완화용 소량 지연
              setTimeout(
                () => createAndSendOffer(String(pid)),
                Math.random() * 400,
              );
            } else {
              addDebugLog(`⏳ Responder → wait offer from ${pid}`);
              updateConnectionState(String(pid), 'waiting-for-offer');
            }
          });
        }
      },
      onError: (error) => {
        addDebugLog(`❌ WebSocket connection error: ${error}`);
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
    updateConnectionState,
    addDebugLog,
  ]);

  // 초기 연결
  useEffect(() => {
    if (isInitialized.current) {
      addDebugLog('ℹ️ Already initialized, skipping...');
      return;
    }

    addDebugLog(
      `Init check - participants: ${participants.length}, localStream: ${!!localStream}, myKey: ${myKey}`,
    );

    if (participants.length > 0 && localStream && myKey) {
      addDebugLog('All conditions met, starting connection...');
      isInitialized.current = true;
      connectWebSocket();
    } else {
      const missing: string[] = [];
      if (participants.length === 0) missing.push('participants');
      if (!localStream) missing.push('localStream');
      if (!myKey) missing.push('myKey');
      addDebugLog(`Waiting for: ${missing.join(', ')}`);
    }

    return () => {
      if (isInitialized.current) {
        addDebugLog('🧹 Cleaning up connections...');
        webRTCService.current.closeAllConnections?.();
        stompService.current.disconnect();
        isInitialized.current = false;
        pcReadyForIce.current.clear();
        pendingCandidates.current.clear();
      }
    };
  }, [participants, localStream, myKey, connectWebSocket, addDebugLog]);

  const reconnect = useCallback(() => {
    addDebugLog('🔁 Manual reconnection requested');
    isInitialized.current = false;
    webRTCService.current.closeAllConnections?.();
    stompService.current.disconnect();
    setConnectionStatus('connecting');
    setTimeout(() => {
      connectWebSocket();
    }, 300);
  }, [connectWebSocket, addDebugLog]);

  // 실제로 연결된 참여자만 필터링
  const connectedParticipants = useCallback(() => {
    return participants.filter(participantId => {
      // 내가 아닌 참여자 중에서 실제로 스트림이 연결된 사용자만
      return participantId !== myKey && remoteStreams.has(participantId);
    });
  }, [participants, myKey, remoteStreams]);

  return {
    remoteStreams,
    connectionStatus,
    debugInfo,
    connectedParticipants: connectedParticipants(),
    disconnect: () => {
      addDebugLog('Disconnecting...');
      webRTCService.current.closeAllConnections?.();
      stompService.current.disconnect();
    },
    reconnect,
  };
};
