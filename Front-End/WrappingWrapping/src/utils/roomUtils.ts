import { jobs } from '../types/interfaces/mainPage';
import type { ReservationInfo } from '../types/interfaces/mypage';
import { roomApiController } from '../api/roomApiController';
import { jwtDecode } from 'jwt-decode';
import { AuthUtils } from './authUtils';
import { useRoomStore } from '../stores/useRoomStore';

export const findLabelByValue = (value: string): string => {
  const job = jobs.find((job) => job.value === value);
  return job ? job.label : value;
};

export const futureOnlyReservations = (reservations: ReservationInfo[]) => {
  const now = Date.now();
  return reservations.filter((r) => new Date(r.scheduledTime).getTime() > now);
};

export const sortReservationsByTime = (reservations: ReservationInfo[]) => {
  const sorted = futureOnlyReservations(reservations).sort(
    (a, b) =>
      new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime(),
  );
  return sorted;
};

export const getToken = async (roomId: string): Promise<string> => {
  // jwt 디코드 하여 사용자 id 추출
  const token = AuthUtils.getAccessToken();
  if (!token) {
    throw new Error('No access token found');
  }

  const decoded: any = jwtDecode(token);

  const response = await roomApiController({
    method: 'POST' as const,
    url: '/token',
    data: {
      roomId,
      participantId: decoded.sub,
    },
  });
  const liveKitToken = response.data.result;
  return liveKitToken;
};

export const getIndexByParticipantId = (id: string): number => {
  const roomStore = useRoomStore.getState();
  const participants = roomStore.presentationOrder;
  return participants.indexOf(id);
};
