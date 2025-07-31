package backend.WrappingWrapping.domain.reservation.utils;

import backend.WrappingWrapping.domain.reservation.Reservation;
import backend.WrappingWrapping.domain.reservation.service.ReservationService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class ReservationScheduler {
    private final ReservationService reservationService;

    @Scheduled(cron = "0 20,50 * * * *") // 매시각 20분, 50분마다 확인
    public void activateReservations() {
        List<Reservation> reservationsToActivate = reservationService.getReservationsToActivateSoon();
        for (Reservation reservation : reservationsToActivate) {
            reservationService.activateReservation(reservation.getId());
            log.info("Activated reservation: {}", reservation.getId());
        }
    }
}