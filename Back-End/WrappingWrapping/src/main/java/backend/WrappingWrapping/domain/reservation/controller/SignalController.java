package backend.WrappingWrapping.domain.reservation.controller;

import backend.WrappingWrapping.domain.reservation.dto.SignalRequest.SignalMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@RequiredArgsConstructor
@Controller
public class SignalController {

    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/peer/offer/{targetKey}/{roomId}")
    public void offer(@DestinationVariable String targetKey,
                      @DestinationVariable String roomId,
                      @Payload SignalMessage message) {
        messagingTemplate.convertAndSend(
                "/topic/peer/offer/" + targetKey + "/" + roomId,
                message
        );
    }

    @MessageMapping("/peer/answer/{targetKey}/{roomId}")
    public void answer(@DestinationVariable String targetKey,
                       @DestinationVariable String roomId,
                       @Payload SignalMessage message) {
        messagingTemplate.convertAndSend(
                "/topic/peer/answer/" + targetKey + "/" + roomId,
                message
        );
    }

    @MessageMapping("/peer/iceCandidate/{targetKey}/{roomId}")
    public void candidate(@DestinationVariable String targetKey,
                          @DestinationVariable String roomId,
                          @Payload SignalMessage message) {
        messagingTemplate.convertAndSend(
                "/topic/peer/iceCandidate/" + targetKey + "/" + roomId,
                message
        );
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
