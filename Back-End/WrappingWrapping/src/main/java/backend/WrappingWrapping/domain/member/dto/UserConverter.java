package backend.WrappingWrapping.domain.member.dto;

import backend.WrappingWrapping.domain.member.RoleType;
import backend.WrappingWrapping.domain.member.User;
import backend.WrappingWrapping.domain.member.dto.UserResponse.UpdateResponse;
import org.springframework.stereotype.Component;

@Component
public class UserConverter {
    public User toEntity(UserRequest.JoinDTO request) {
        return User.builder()
                .email(request.getEmail())
                .name(request.getName())
                .nickname(request.getNickname())
                .role(RoleType.ROLE_USER)
                .build();
    }

    public UserResponse.JoinResponse toJoinResponse(User user) {
        return UserResponse.JoinResponse.builder()
                .nickname(user.getNickname())
                .email(user.getEmail())
                .joinDate(user.getCreatedAt())
                .build();
    }

    public UserResponse.DetailInfoDTO toDetailInfo(User user) {
        return new UserResponse.DetailInfoDTO(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getNickname()
        );
    }

    public UpdateResponse toUpdateResponse(User user) {
        return new UserResponse.UpdateResponse(
                user.getNickname()
        );
    }
}
