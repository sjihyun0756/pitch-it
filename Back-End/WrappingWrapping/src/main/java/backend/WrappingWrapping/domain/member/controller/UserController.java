package backend.WrappingWrapping.domain.member.controller;

import backend.WrappingWrapping.domain.member.dto.UserRequest;
import backend.WrappingWrapping.domain.member.dto.UserResponse;
import backend.WrappingWrapping.domain.member.service.UserService;
import backend.WrappingWrapping.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {
    private final UserService userService;

    @PostMapping("/join")
    public ApiResponse<UserResponse.JoinResponse> join(@RequestBody @Valid UserRequest.JoinDTO request) {
        UserResponse.JoinResponse joinResponse = userService.join(request);
        System.out.println("here\n" + request.getName() + " " + request.getEmail() + " " + request.getNickname());
        return ApiResponse.onSuccess(joinResponse);
    }

    @DeleteMapping("/delete/{id}")
    public ApiResponse<?> deleteUser(@PathVariable Long id) {
        userService.delete(id);
        return ApiResponse.OK;
    }

    @GetMapping("/check-nickname")
    public ApiResponse<Boolean> checkNickname(@RequestParam("nickname") String nickname) {
        Boolean isAvailable = userService.checkNickname(nickname);

        return ApiResponse.onSuccess(isAvailable);
    }
}
