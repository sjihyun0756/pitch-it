// src/services/TimerSyncService.ts

import { StompService } from './StompService';

export interface TimerSyncMessage {
  type: 'TIMER_UPDATE' | 'TIMER_RESET' | 'SPEAKER_CHANGE' | 'MODE_CHANGE';
  roomId: string;
  countdown: number;
  currentSpeakerIndex: number;
  isPresentationActive: boolean;
  timestamp: number;
  sender: string;
}

export class TimerSyncService {
  private stompService: StompService;
  private roomId: string | null = null;
  private myKey: string | null = null;
  private isHost: boolean = false;
  private lastSyncTime: number = 0;
  private syncInterval: NodeJS.Timeout | null = null;

  constructor(stompService: StompService) {
    this.stompService = stompService;
  }

  // 방 입장 시 초기화
  initialize(roomId: string, myKey: string, isHost: boolean = false): void {
    this.roomId = roomId;
    this.myKey = myKey;
    this.isHost = isHost;

    // 타이머 동기화 채널 구독
    const timerChannel = `/topic/room/${roomId}/timer`;
    this.stompService.subscribe(timerChannel, this.handleTimerMessage.bind(this));

    // 호스트인 경우 주기적 동기화 시작
    if (isHost) {
      this.startPeriodicSync();
    }
  }

  // 타이머 상태 업데이트 (호스트만)
  updateTimer(countdown: number, currentSpeakerIndex: number, isPresentationActive: boolean): void {
    if (!this.isHost || !this.roomId || !this.myKey) return;

    const message: TimerSyncMessage = {
      type: 'TIMER_UPDATE',
      roomId: this.roomId,
      countdown,
      currentSpeakerIndex,
      isPresentationActive,
      timestamp: Date.now(),
      sender: this.myKey,
    };

    const timerChannel = `/topic/room/${this.roomId}/timer`;
    this.stompService.publish(timerChannel, message);
  }

  // 발표자 변경 (호스트만)
  changeSpeaker(currentSpeakerIndex: number): void {
    if (!this.isHost || !this.roomId || !this.myKey) return;

    const message: TimerSyncMessage = {
      type: 'SPEAKER_CHANGE',
      roomId: this.roomId,
      countdown: 0, // countdown은 별도로 업데이트
      currentSpeakerIndex,
      isPresentationActive: true,
      timestamp: Date.now(),
      sender: this.myKey,
    };

    const timerChannel = `/topic/room/${this.roomId}/timer`;
    this.stompService.publish(timerChannel, message);
  }

  // 모드 변경 (호스트만)
  changeMode(isPresentationActive: boolean): void {
    if (!this.isHost || !this.roomId || !this.myKey) return;

    const message: TimerSyncMessage = {
      type: 'MODE_CHANGE',
      roomId: this.roomId,
      countdown: 0, // countdown은 별도로 업데이트
      currentSpeakerIndex: 0,
      isPresentationActive,
      timestamp: Date.now(),
      sender: this.myKey,
    };

    const timerChannel = `/topic/room/${this.roomId}/timer`;
    this.stompService.publish(timerChannel, message);
  }

  // 타이머 리셋 (호스트만)
  resetTimer(): void {
    if (!this.isHost || !this.roomId || !this.myKey) return;

    const message: TimerSyncMessage = {
      type: 'TIMER_RESET',
      roomId: this.roomId,
      countdown: 600, // 10분
      currentSpeakerIndex: 0,
      isPresentationActive: false,
      timestamp: Date.now(),
      sender: this.myKey,
    };

    const timerChannel = `/topic/room/${this.roomId}/timer`;
    this.stompService.publish(timerChannel, message);
  }

  // 메시지 핸들러
  private handleTimerMessage(message: TimerSyncMessage): void {
    // 자신이 보낸 메시지는 무시
    if (message.sender === this.myKey) return;

    // 메시지가 너무 오래된 경우 무시 (1초 이상)
    if (Date.now() - message.timestamp > 1000) return;

    // 이벤트 발생
    const event = new CustomEvent('timerSync', { detail: message });
    window.dispatchEvent(event);
  }

  // 주기적 동기화 시작 (호스트만)
  private startPeriodicSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }

    this.syncInterval = setInterval(() => {
      if (this.isHost && this.roomId) {
        // 현재 타이머 상태를 브로드캐스트
        // 이는 useTimer에서 호출됨
      }
    }, 5000); // 5초마다 동기화
  }

  // 정리
  cleanup(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }

    if (this.roomId) {
      const timerChannel = `/topic/room/${this.roomId}/timer`;
      this.stompService.unsubscribe(timerChannel);
    }

    this.roomId = null;
    this.myKey = null;
    this.isHost = false;
  }

  // 현재 상태 확인
  getStatus(): { roomId: string | null; isHost: boolean; isConnected: boolean } {
    return {
      roomId: this.roomId,
      isHost: this.isHost,
      isConnected: this.stompService.isConnected(),
    };
  }
}
