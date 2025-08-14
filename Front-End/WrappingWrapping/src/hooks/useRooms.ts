// src/hooks/useRooms.ts

import { useEffect, useState } from 'react';
import { useRoomStore } from '../stores/useRoomStore';
import apiController from '../api/apiController';

// 방 정보 가져오기
export const useRooms = (roomId: string) => {
  const [room, setRoom] = useState(null);
  const [order, setOrder] = useState<string[]>([]);

  useEffect(() => {
    // 방 정보
    const fetchRoom = async () => {
      try {
        const response = await apiController({
          method: 'GET' as const,
          url: `/reservations/detail/${roomId}`,
        });

        console.log('방 정보:', response.data);

        setRoom(response.data);
      } catch (error) {
        console.error('방 정보 가져오기 실패:', error);
      }
    };

    fetchRoom();

    // 발표 순서
    const fetchOrder = async () => {
      try {
        const response = await apiController({
          method: 'GET' as const,
          url: `/reservations/order/${roomId}`,
        });

        console.log('발표 순서:', response.data);

        // order string으로
        const orderData = response.data.result.order.map(String);
        setOrder(orderData);
      } catch (error) {
        console.error('발표 순서 가져오기 실패:', error);
      }
    };

    fetchOrder();
  }, [roomId]);

  useEffect(() => {
    const roomStore = useRoomStore.getState();

    roomStore.setRoomId(roomId);
  }, [room]);

  useEffect(() => {
    const roomStore = useRoomStore.getState();

    roomStore.setPresentationOrder(order);
  }, [order]);

  return { room, order };
};
