import { useState } from 'react';
import ReservationCard from './ReservationCard';
import { reservationsdata } from '../../utils/reservation';

export default function ReservationList() {
  const [reservations, setReservations] = useState(reservationsdata);

  const handleCancel = (id: number) => {
    setReservations((prev) => prev.filter((res) => res.id !== id));
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-semibold mb-4">내 예약</h2>
      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        {reservations.map((res) => (
          <ReservationCard
            key={res.id}
            id={res.id}
            date={res.date}
            job={res.job}
            title={res.title}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
