package backend.WrappingWrapping.domain.member.controller;

import backend.WrappingWrapping.domain.member.dto.UserRequest;
import backend.WrappingWrapping.domain.member.dto.UserResponse;
import backend.WrappingWrapping.domain.member.service.UserService;
import backend.WrappingWrapping.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController("/api/v1/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {
    private final UserService userService;

    @PostMapping("/join")
    public ApiResponse<UserResponse.JoinResponse> join(@RequestBody @Valid UserRequest.JoinDTO request) {
        UserResponse.JoinResponse joinResponse = userService.join(request);

        return ApiResponse.onSuccess(joinResponse);
    }

    @DeleteMapping("/delete/{id}")
    public ApiResponse<?> deleteUser(@PathVariable Long id) {
        userService.delete(id);
        return ApiResponse.OK;
    }
}
