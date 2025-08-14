// src/hooks/usePresentationOrder.ts

import { useEffect, useState } from 'react';
import { useRoomStore } from '../stores/useRoomStore';
import apiController from '../api/apiController';

export const usePresentationOrder = (roomId: string) => {
  const [order, setOrder] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) return;

    const fetchOrder = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await apiController({
          method: 'GET' as const,
          url: `/reservations/order/${roomId}`,
        });

        console.log('발표 순서:', response.data);

        const orderData = response.data.result.order.map(String);
        setOrder(orderData);
      } catch (error) {
        console.error('발표 순서 가져오기 실패:', error);
        setError('발표 순서를 가져오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [roomId]);

  useEffect(() => {
    const roomStore = useRoomStore.getState();
    roomStore.setPresentationOrder(order);
  }, [order]);

  return { order, loading, error };
};
