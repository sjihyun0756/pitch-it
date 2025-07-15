package backend.WrappingWrapping.domain.member.controller;

import backend.WrappingWrapping.domain.member.dto.MemberRequest;
import backend.WrappingWrapping.domain.member.dto.MemberResponse;
import backend.WrappingWrapping.domain.member.service.MemberService;
import backend.WrappingWrapping.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@Slf4j
public class MemberController {
    private final MemberService memberService;

    @PostMapping("/join")
    public ApiResponse<MemberResponse.JoinResponse> join(@RequestBody @Valid MemberRequest.JoinDTO request) {
        MemberResponse.JoinResponse joinResponse = memberService.join(request);

        return ApiResponse.onSuccess(joinResponse);
    }
}
