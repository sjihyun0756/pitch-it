package backend.WrappingWrapping.domain.reservation.dto;

import lombok.Getter;
import lombok.Setter;

public class SignalRequest {
    @Getter
    @Setter
    public static class SignalMessage {
        private String sender;
        private String type;
        private Object data;
    }
}
