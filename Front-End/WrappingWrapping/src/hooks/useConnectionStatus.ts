// hooks/useConnectionStatus.ts
import { useState, useEffect, useCallback } from 'react';

export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'failed'
  | 'disconnected';

interface ConnectionQuality {
  level: 'excellent' | 'good' | 'fair' | 'poor';
  packetLoss: number;
  latency: number;
  jitter: number;
}

interface UseConnectionStatusProps {
  peerConnection?: RTCPeerConnection;
  websocketConnected?: boolean;
}

export const useConnectionStatus = ({
  peerConnection,
  websocketConnected = false,
}: UseConnectionStatusProps) => {
  const [connectionState, setConnectionState] =
    useState<ConnectionState>('idle');
  const [connectionQuality, setConnectionQuality] = useState<ConnectionQuality>(
    {
      level: 'good',
      packetLoss: 0,
      latency: 0,
      jitter: 0,
    },
  );
  const [stats, setStats] = useState<RTCStatsReport | null>(null);

  // 연결 상태 모니터링
  useEffect(() => {
    if (!peerConnection) {
      setConnectionState('idle');
      return;
    }

    const handleConnectionStateChange = () => {
      const state = peerConnection.connectionState;

      switch (state) {
        case 'new':
          setConnectionState('connecting');
          break;
        case 'connecting':
          setConnectionState('connecting');
          break;
        case 'connected':
          setConnectionState('connected');
          break;
        case 'disconnected':
          setConnectionState('reconnecting');
          break;
        case 'failed':
          setConnectionState('failed');
          break;
        case 'closed':
          setConnectionState('disconnected');
          break;
      }
    };

    peerConnection.addEventListener(
      'connectionstatechange',
      handleConnectionStateChange,
    );

    // 초기 상태 설정
    handleConnectionStateChange();

    return () => {
      peerConnection.removeEventListener(
        'connectionstatechange',
        handleConnectionStateChange,
      );
    };
  }, [peerConnection]);

  // WebSocket 상태와 동기화
  useEffect(() => {
    if (!websocketConnected && connectionState === 'connected') {
      setConnectionState('reconnecting');
    }
  }, [websocketConnected, connectionState]);

  // 연결 품질 모니터링
  useEffect(() => {
    if (!peerConnection || connectionState !== 'connected') return;

    const interval = setInterval(async () => {
      try {
        const stats = await peerConnection.getStats();
        setStats(stats);

        // 통계 분석
        let totalPacketsLost = 0;
        let totalPacketsReceived = 0;
        let totalRoundTripTime = 0;
        let totalJitter = 0;
        let statsCount = 0;

        stats.forEach((report) => {
          if (report.type === 'inbound-rtp' && report.kind === 'video') {
            totalPacketsLost += report.packetsLost || 0;
            totalPacketsReceived += report.packetsReceived || 0;
            totalJitter += report.jitter || 0;
            statsCount++;
          }

          if (
            report.type === 'candidate-pair' &&
            report.state === 'succeeded'
          ) {
            totalRoundTripTime += report.currentRoundTripTime || 0;
          }
        });

        // 패킷 손실률 계산
        const packetLoss =
          totalPacketsReceived > 0
            ? (totalPacketsLost / (totalPacketsLost + totalPacketsReceived)) *
              100
            : 0;

        // 평균 지연시간 (ms)
        const latency = totalRoundTripTime * 1000;

        // 평균 지터 (ms)
        const jitter = statsCount > 0 ? (totalJitter / statsCount) * 1000 : 0;

        // 연결 품질 레벨 결정
        let level: ConnectionQuality['level'] = 'excellent';
        if (packetLoss > 5 || latency > 300 || jitter > 50) {
          level = 'poor';
        } else if (packetLoss > 2 || latency > 150 || jitter > 30) {
          level = 'fair';
        } else if (packetLoss > 0.5 || latency > 50 || jitter > 10) {
          level = 'good';
        }

        setConnectionQuality({
          level,
          packetLoss: Math.round(packetLoss * 100) / 100,
          latency: Math.round(latency),
          jitter: Math.round(jitter),
        });
      } catch (error) {
        // console.error('Failed to get connection stats:', error);
      }
    }, 2000); // 2초마다 체크

    return () => clearInterval(interval);
  }, [peerConnection, connectionState]);

  // 재연결 시도
  const reconnect = useCallback(() => {
    setConnectionState('reconnecting');
    // 재연결 로직은 상위 컴포넌트에서 처리
  }, []);

  // 연결 상태 메시지
  const getConnectionMessage = useCallback((): string => {
    switch (connectionState) {
      case 'idle':
        return '대기 중...';
      case 'connecting':
        return '연결 중...';
      case 'connected':
        return '연결됨';
      case 'reconnecting':
        return '재연결 중...';
      case 'failed':
        return '연결 실패';
      case 'disconnected':
        return '연결 끊김';
      default:
        return '';
    }
  }, [connectionState]);

  return {
    connectionState,
    connectionQuality,
    stats,
    reconnect,
    getConnectionMessage,
    isConnected: connectionState === 'connected',
    isConnecting:
      connectionState === 'connecting' || connectionState === 'reconnecting',
    hasFailed: connectionState === 'failed',
  };
};
