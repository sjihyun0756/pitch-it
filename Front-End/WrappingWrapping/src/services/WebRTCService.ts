// src/services/WebRTCService.ts

export class WebRTCService {
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private readonly iceServers: RTCIceServer[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    {
      urls: 'turn:pitch-it.co.kr:3478',
      username: 'wrappingwrapping',
      credential: 'wrapping304',
    },
  ];

  createPeerConnection(
    targetKey: string,
    localStream: MediaStream,
    onIceCandidate: (candidate: RTCIceCandidate) => void,
    onTrack: (stream: MediaStream) => void,
  ): RTCPeerConnection {
    const pc = new RTCPeerConnection({
      iceServers: this.iceServers,
    });

    // ICE candidate 이벤트
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        onIceCandidate(event.candidate);
      }
    };

    // 원격 스트림 수신
    pc.ontrack = (event) => {
      if (event.streams[0]) {
        onTrack(event.streams[0]);
      }
    };

    // 로컬 스트림 추가
    localStream.getTracks().forEach((track) => {
      pc.addTrack(track, localStream);
    });

    this.peerConnections.set(targetKey, pc);
    return pc;
  }

  async createOffer(pc: RTCPeerConnection): Promise<RTCSessionDescriptionInit> {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    return offer;
  }

  async createAnswer(
    pc: RTCPeerConnection,
  ): Promise<RTCSessionDescriptionInit> {
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    return answer;
  }

  async handleRemoteOffer(
    targetKey: string,
    offer: RTCSessionDescriptionInit,
    localStream: MediaStream,
    onIceCandidate: (candidate: RTCIceCandidate) => void,
    onTrack: (stream: MediaStream) => void,
  ): Promise<RTCSessionDescriptionInit> {
    let pc = this.peerConnections.get(targetKey);

    if (!pc) {
      pc = this.createPeerConnection(
        targetKey,
        localStream,
        onIceCandidate,
        onTrack,
      );
    }

    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    return this.createAnswer(pc);
  }

  async handleRemoteAnswer(
    targetKey: string,
    answer: RTCSessionDescriptionInit,
  ): Promise<void> {
    const pc = this.peerConnections.get(targetKey);
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    }
  }

  async addIceCandidate(
    targetKey: string,
    candidate: RTCIceCandidateInit,
  ): Promise<boolean> {
    const pc = this.peerConnections.get(targetKey);

    if (!pc || pc.connectionState === 'closed') {
      console.warn(`추가 불가: ${targetKey}`);
      return false;
    }

    try {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
      return true;
    } catch (error) {
      console.error(`ICE candidate 실패: `, error);
      return false;
    }
  }

  getPeerConnection(targetKey: string): RTCPeerConnection | undefined {
    return this.peerConnections.get(targetKey);
  }

  closeAllConnections(): void {
    this.peerConnections.forEach((pc) => pc.close());
    this.peerConnections.clear();
  }

  closeConnection(targetKey: string): void {
    const pc = this.peerConnections.get(targetKey);
    if (pc) {
      pc.close();
      this.peerConnections.delete(targetKey);
    }
  }
}
