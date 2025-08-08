// src/stores/useMediaStore.ts

import React from 'react';
import { create } from 'zustand';

interface MediaStore {
  localStreamRef: React.RefObject<MediaStream | null>;
  initializeStream: () => Promise<MediaStream>;
  cleanUpStream: () => void;
}

export const useMediaStore = create<MediaStore>((_set, get) => ({
  localStreamRef: React.createRef<MediaStream>(), // useRef로 변경

  // 스트림 초기화
  initializeStream: async () => {
    const { localStreamRef } = get();
    if (localStreamRef.current) return localStreamRef.current;

    // 사용자 미디어 장치 접근 요청
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    localStreamRef.current = stream; // localStream을 useRef로 저장
    return stream;
  },

  // 스트림 정리
  cleanUpStream: () => {
    const { localStreamRef } = get();
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
  },
}));
