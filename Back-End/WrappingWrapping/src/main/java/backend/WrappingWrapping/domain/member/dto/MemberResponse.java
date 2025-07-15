package backend.WrappingWrapping.domain.member.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public abstract class MemberResponse {

    @Builder
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JoinResponse {

        String email;
        LocalDateTime join_date;
    }
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DetailInfoDTO{
        Long id;
        String email;
    }
}
