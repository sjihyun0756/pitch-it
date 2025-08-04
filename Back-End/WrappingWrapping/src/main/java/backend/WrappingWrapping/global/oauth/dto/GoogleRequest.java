package backend.WrappingWrapping.global.oauth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

public class GoogleRequest {
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GoogleJoinRequest {
        @Email
        @NotNull
        private String email;

        @NotNull
        private String name;

        @NotNull
        private String nickname;
    }

}
