// src/services/StompService.ts

import { Client, IMessage } from '@stomp/stompjs';

interface StompConfig {
  brokerURL: string;
  accessToken: string;
  onConnect?: () => void;
  onError?: (error: any) => void;
}

interface SignalMessage {
  sender: string;
  type: string;
  data: any;
}

export class StompService {
  private client: Client | null = null;
  private subscriptions: Map<string, any> = new Map();

  connect(config: StompConfig): void {
    this.client = new Client({
      brokerURL: config.brokerURL,
      connectHeaders: {
        Authorization: `Bearer ${config.accessToken}`,
      },
      // debug: (str) => console.log(str),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    // this.client.onConnect = (frame) => {
    this.client.onConnect = () => {
      // console.log('✅ STOMP 연결됨:', frame);
      config.onConnect?.();
    };

    this.client.onStompError = (frame) => {
      // console.error('❌ STOMP 에러:', frame.headers['message']);
      config.onError?.(frame);
    };

    this.client.activate();
  }

  subscribe(channel: string, callback: (message: SignalMessage) => void): void {
    if (!this.client?.connected) {
      // console.error('STOMP client not connected');
      return;
    }

    const subscription = this.client.subscribe(channel, (message: IMessage) => {
      try {
        const parsedMessage = JSON.parse(message.body);
        callback(parsedMessage);
      } catch (error) {
        // console.error('메시지 파싱 실패:', error);
      }
    });

    this.subscriptions.set(channel, subscription);
  }

  publish(destination: string, message: SignalMessage): void {
    if (!this.client?.connected) {
      // console.error('STOMP client not connected');
      return;
    }

    this.client.publish({
      destination,
      body: JSON.stringify(message),
    });
  }

  unsubscribe(channel: string): void {
    const subscription = this.subscriptions.get(channel);
    if (subscription) {
      subscription.unsubscribe();
      this.subscriptions.delete(channel);
    }
  }

  disconnect(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.subscriptions.clear();

    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
  }

  isConnected(): boolean {
    return this.client?.connected ?? false;
  }
}
