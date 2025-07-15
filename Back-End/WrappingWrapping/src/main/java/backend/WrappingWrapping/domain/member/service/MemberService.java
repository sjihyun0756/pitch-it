package backend.WrappingWrapping.domain.member.service;

import backend.WrappingWrapping.domain.member.Member;
import backend.WrappingWrapping.domain.member.dto.MemberConverter;
import backend.WrappingWrapping.domain.member.dto.MemberRequest;
import backend.WrappingWrapping.domain.member.dto.MemberResponse;
import backend.WrappingWrapping.domain.member.repository.MemberRepository;
import backend.WrappingWrapping.response.exception.GeneralException;
import backend.WrappingWrapping.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository repository;
    private final MemberConverter memberConverter;
    private final BCryptPasswordEncoder bCryptPasswordEncoder;

    @Transactional
    public MemberResponse.JoinResponse join(MemberRequest.JoinDTO request) {
        Optional.of(request.getEmail())
                .filter(email -> !repository.existsByEmail(email))
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_DUPLICATE_BY_EMAIL));
        Member newMember = memberConverter.toEntity(request);
        newMember.setPassword(bCryptPasswordEncoder.encode(request.getPassword()));

        Member savedMember = repository.save(newMember);

        return memberConverter.toJoinResponse(savedMember);
    }

}
