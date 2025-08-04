package backend.WrappingWrapping.domain.member.dto;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

public abstract class UserResponse {

    @Builder
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JoinResponse {
        String nickname;
        String email;
        LocalDateTime joinDate;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DetailInfoDTO {
        Long id;
        String email;
        String name;
        String nickname;
    }

    @Builder
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateResponse {
        String nickname;
    }
}
