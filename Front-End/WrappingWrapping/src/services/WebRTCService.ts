// src/services/WebRTCService.ts

export class WebRTCService {
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private pendingIceCandidates: Map<string, RTCIceCandidateInit[]> = new Map();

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

    // 대기중인 ICE candidate 처리
    await this.processPendingIceCandidates(targetKey);

    return this.createAnswer(pc);
  }

  async handleRemoteAnswer(
    targetKey: string,
    answer: RTCSessionDescriptionInit,
  ): Promise<void> {
    const pc = this.peerConnections.get(targetKey);
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));

      // 대기중인 ICE candidate 처리
      await this.processPendingIceCandidates(targetKey);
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

    // Remote description이 없으면 대기 큐에 추가
    if (!pc.remoteDescription) {
      console.log(`ICE candidate 대기 중: ${targetKey}`);
      this.addToPendingQueue(targetKey, candidate);
      return true;
    }

    try {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
      console.log(`ICE candidate 추가 성공: ${targetKey}`);
      return true;
    } catch (error) {
      console.error(`ICE candidate 실패: `, error);
      return false;
    }
  }

  private addToPendingQueue(
    targetKey: string,
    candidate: RTCIceCandidateInit,
  ): void {
    if (!this.pendingIceCandidates.has(targetKey)) {
      this.pendingIceCandidates.set(targetKey, []);
    }
    this.pendingIceCandidates.get(targetKey)!.push(candidate);
  }

  private async processPendingIceCandidates(targetKey: string): Promise<void> {
    const pendingCandidates = this.pendingIceCandidates.get(targetKey);
    if (!pendingCandidates || pendingCandidates.length === 0) {
      return;
    }

    const pc = this.peerConnections.get(targetKey);
    if (!pc) {
      return;
    }

    console.log(
      `대기중인 ICE candidate ${pendingCandidates.length}개 처리 시작: ${targetKey}`,
    );

    for (const candidate of pendingCandidates) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error('대기중인 ICE candidate 처리 실패:', error);
      }
    }

    this.pendingIceCandidates.delete(targetKey);
    console.log(`대기중인 ICE candidate 처리 완료: ${targetKey}`);
  }

  getPeerConnection(targetKey: string): RTCPeerConnection | undefined {
    return this.peerConnections.get(targetKey);
  }

  hasPeer(targetKey: string): boolean {
    return this.peerConnections.has(targetKey);
  }

  closeAllConnections(): void {
    this.peerConnections.forEach((pc) => pc.close());
    this.peerConnections.clear();
    this.pendingIceCandidates.clear();
  }

  closeConnection(targetKey: string): void {
    const pc = this.peerConnections.get(targetKey);
    if (pc) {
      pc.close();
      this.peerConnections.delete(targetKey);
    }

    // 대기중인 ICE candidate도 정리
    this.pendingIceCandidates.delete(targetKey);
  }

  // private serializeIceCandidate(
  //   candidate: RTCIceCandidate,
  // ): RTCIceCandidateInit {
  //   return {
  //     candidate: candidate.candidate,
  //     sdpMid: candidate.sdpMid,
  //     sdpMLineIndex: candidate.sdpMLineIndex,
  //     usernameFragment: candidate.usernameFragment,
  //   };
  // }
}
