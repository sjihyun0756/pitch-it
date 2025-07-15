package backend.WrappingWrapping.domain.member.dto;

import backend.WrappingWrapping.domain.member.Member;
import org.springframework.stereotype.Component;

@Component
public class MemberConverter {
    public Member toEntity(MemberRequest.JoinDTO request) {
        return Member.builder()
                .email(request.getEmail())
                .build();
    }
    public MemberResponse.JoinResponse toJoinResponse(Member member) {
        return MemberResponse.JoinResponse.builder()
                .email(member.getEmail())
                .join_date(member.getCreatedAt())
                .build();
    }
}
