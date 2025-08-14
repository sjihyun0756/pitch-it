import { jobs } from '../types/interfaces/mainPage';
import type { ReservationInfo } from '../types/interfaces/mypage';
import { roomApiController } from '../api/roomApiController';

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
  const response = await roomApiController({
    method: 'POST' as const,
    url: '/token',
    data: {
      roomId,
      participantId: 'user-' + Math.floor(Math.random() * 1000000),
    },
  });
  const token = response.data.result;
  return token;
};
