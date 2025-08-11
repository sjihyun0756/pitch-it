package backend.WrappingWrapping.domain.reservation.controller;

import backend.WrappingWrapping.domain.reservation.dto.ReservationResponse.DetailInfo;
import backend.WrappingWrapping.domain.reservation.dto.SignalRequest.SignalMessage;
import backend.WrappingWrapping.domain.reservation.service.ReservationService;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@RequiredArgsConstructor
@Controller
@Slf4j
public class SignalController {

    private final SimpMessagingTemplate messagingTemplate;
    private final ReservationService reservationService;

    @MessageMapping("/peer/offer/{targetKey}/{roomId}")
    public void offer(@DestinationVariable String targetKey,
                      @DestinationVariable String roomId,
                      @Payload SignalMessage message) {
        DetailInfo reservation = reservationService.getReservation(Long.parseLong(roomId));
        if (LocalDateTime.now().isAfter(reservation.getScheduledTime().plusMinutes(10))) {
            messagingTemplate.convertAndSend("/user/" + message.getSender() + "/queue/errors",
                    "입장 가능 시간이 지났습니다.");
            return;
        }
        log.info("OFFER -> to={}, room={}, from={}, hasSdp={}",
                targetKey, roomId, message.getSender(), message.getData() != null);
        messagingTemplate.convertAndSend("/topic/peer/offer/" + targetKey + "/" + roomId, message);
    }

    @MessageMapping("/peer/ready/{roomId}")
    public void ready(@DestinationVariable String roomId, @Payload String userKey) {
        messagingTemplate.convertAndSend("/topic/peer/ready/" + roomId, userKey);
    }

    @MessageMapping("/peer/answer/{targetKey}/{roomId}")
    public void answer(@DestinationVariable String targetKey,
                       @DestinationVariable String roomId,
                       @Payload SignalMessage message) {
        log.info("ANSWER -> to={}, room={}, from={}, hasSdp={}",
                targetKey, roomId, message.getSender(), message.getData() != null);
        // ↓↓↓ 구독 채널과 1:1 매칭
        messagingTemplate.convertAndSend("/topic/peer/answer/" + targetKey + "/" + roomId, message);
    }

    @MessageMapping("/peer/iceCandidate/{targetKey}/{roomId}")
    public void candidate(@DestinationVariable String targetKey,
                          @DestinationVariable String roomId,
                          @Payload SignalMessage message) {
        log.debug("CAND -> to={}, room={}, from={}, hasData={}",
                targetKey, roomId, message.getSender(), message.getData() != null);
        messagingTemplate.convertAndSend("/topic/peer/iceCandidate/" + targetKey + "/" + roomId, message);
    }

    @MessageMapping("/call/key")
    public void callKey(@Payload String signal) {
        messagingTemplate.convertAndSend("/topic/call/key", signal);
    }

    @MessageMapping("/send/key")
    public void sendKey(@Payload String signal) {
        messagingTemplate.convertAndSend("/topic/send/key", signal);
    }
}
