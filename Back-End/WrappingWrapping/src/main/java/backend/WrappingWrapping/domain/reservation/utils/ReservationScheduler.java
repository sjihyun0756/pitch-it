package backend.WrappingWrapping.domain.reservation.utils;

import backend.WrappingWrapping.domain.reservation.Reservation;
import backend.WrappingWrapping.domain.reservation.service.ReservationService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ReservationScheduler {
    private final ReservationService reservationService;

    @Scheduled(fixedRate = 600000) // 매 10분마다 확인
    public void activateReservations() {
        List<Reservation> reservationsToActivate = reservationService.getReservationsToActivateSoon();
        for (Reservation reservation : reservationsToActivate) {
            reservationService.activateReservation(reservation.getId());
            System.out.println("[Scheduler] Activated reservation roomId: " + reservation.getId());
        }
    }
}