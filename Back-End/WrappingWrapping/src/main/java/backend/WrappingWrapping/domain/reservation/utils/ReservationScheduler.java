package backend.WrappingWrapping.domain.reservation.utils;

import backend.WrappingWrapping.domain.member.dto.UserResponse.DetailInfoDTO;
import backend.WrappingWrapping.domain.member.service.UserService;
import backend.WrappingWrapping.domain.reservation.Reservation;
import backend.WrappingWrapping.domain.reservation.service.ReservationService;
import backend.WrappingWrapping.global.mail.MailService;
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
    private final UserService userService;
    private final MailService mailService;

    @Scheduled(cron = "0 20,50 * * * *") // 매시각 20분, 50분마다 확인
    public void activateReservations() {
        List<Reservation> reservationsToActivate = reservationService.getReservationsToActivateSoon();
        for (Reservation reservation : reservationsToActivate) {
            reservationService.activateReservation(reservation.getId());
            log.info("Activated reservation: {}", reservation.getId());

            String meetingUrl = "https://pitch-it.co.kr/meeting/" + reservation.getId();

            for (Long participantId : reservation.getParticipantIds()) {
                DetailInfoDTO participant = userService.getUser(participantId);
                mailService.sendMeetingInvitation(
                        participant.getEmail(),
                        meetingUrl,
                        reservation.getTitle(),
                        reservation.getScheduledTime().toString()
                );
                log.info("Sent email to: {}", participant.getEmail());
            }
        }
    }
}