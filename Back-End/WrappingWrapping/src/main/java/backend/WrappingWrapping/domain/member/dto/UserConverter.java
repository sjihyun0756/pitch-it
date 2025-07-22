package backend.WrappingWrapping.domain.member.dto;

import backend.WrappingWrapping.domain.member.RoleType;
import backend.WrappingWrapping.domain.member.User;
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
                .email(user.getEmail())
                .joinDate(user.getCreatedAt())
                .build();
    }
}
