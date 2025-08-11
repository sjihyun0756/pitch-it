// src/utils/webrtcConfig.ts
import { wsUrl } from '../types/interfaces/api';

export const WEBRTC_CONFIG = {
  // ICE 서버 설정
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    {
      urls: 'turn:pitch-it.co.kr:3478',
      username: 'wrappingwrapping',
      credential: 'wrapping304',
    },
  ],

  // WebSocket 설정
  websocket: {
    brokerURL: wsUrl,
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
  },

  // 미디어 제약 조건
  mediaConstraints: {
    video: {
      width: { min: 640, ideal: 1280, max: 1920 },
      height: { min: 480, ideal: 720, max: 1080 },
      frameRate: { ideal: 30, max: 60 },
    },
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  },

  // 시그널링 채널 패턴
  signaling: {
    offerChannel: (myKey: string, roomId: string) =>
      `/topic/peer/offer/${myKey}/${roomId}`,
    answerChannel: (myKey: string, roomId: string) =>
      `/topic/peer/answer/${myKey}/${roomId}`,
    iceCandidateChannel: (myKey: string, roomId: string) =>
      `/topic/peer/iceCandidate/${myKey}/${roomId}`,

    sendOfferDestination: (targetKey: string, roomId: string) =>
      `/app/peer/offer/${targetKey}/${roomId}`,
    sendAnswerDestination: (targetKey: string, roomId: string) =>
      `/app/peer/answer/${targetKey}/${roomId}`,
    sendIceCandidateDestination: (targetKey: string, roomId: string) =>
      `/app/peer/iceCandidate/${targetKey}/${roomId}`,
  },

  // 타임아웃 설정
  timeouts: {
    connectionTimeout: 30000, // 30초
    reconnectionDelay: 3000, // 3초
    videoRetryDelay: 500, // 0.5초
  },
};

// 환경별 설정 오버라이드
export const getWebRTCConfig = () => {
  const config = { ...WEBRTC_CONFIG };

  // 프로덕션 환경일 때
  // if (process.env.NODE_ENV === 'production') {
  //   config.websocket.brokerURL =
  //     process.env.REACT_APP_WS_URL || 'wss://your-domain.com/ws';
  // }

  return config;
};
