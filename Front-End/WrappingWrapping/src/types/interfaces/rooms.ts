// src/types/interfaces/rooms.ts

import { RemoteTrackPublication } from 'livekit-client';

export type TrackInfo = {
  trackPublication: RemoteTrackPublication;
  participantIdentity: string;
};

export interface RoomInfo {
  jobCategory: string;
  modeType: string;
  participantIds: number[];
  question: string | null;
  requirements: string | null;
  scheduledTime: string;
  situation: string | null;
  title: string;
}
