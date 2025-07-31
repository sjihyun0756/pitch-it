package backend.WrappingWrapping.domain.member.controller;

import backend.WrappingWrapping.domain.member.User;
import backend.WrappingWrapping.domain.member.dto.UserRequest;
import backend.WrappingWrapping.domain.member.dto.UserResponse;
import backend.WrappingWrapping.domain.member.service.UserService;
import backend.WrappingWrapping.domain.reservation.service.ReservationService;
import backend.WrappingWrapping.global.auth.LoginMember;
import backend.WrappingWrapping.response.ApiResponse;
import backend.WrappingWrapping.response.exception.GeneralException;
import backend.WrappingWrapping.response.status.ErrorStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {
    private final UserService userService;
    private final ReservationService reservationService;

    @GetMapping
    public ApiResponse<UserResponse.DetailInfoDTO> getMyInfo(@LoginMember User user) {
        if (user == null) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED);
        }
        UserResponse.DetailInfoDTO response = userService.getUser(user.getId());
        return ApiResponse.onSuccess(response);
    }

    @PostMapping("/join")
    public ApiResponse<UserResponse.JoinResponse> join(@RequestBody @Valid UserRequest.JoinDTO request) {
        UserResponse.JoinResponse joinResponse = userService.join(request);
        System.out.println("here\n" + request.getName() + " " + request.getEmail() + " " + request.getNickname());
        return ApiResponse.onSuccess(joinResponse);
    }

    @DeleteMapping
    public ApiResponse<?> deleteUser(@LoginMember User user) {
        if (user == null) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED);
        }
        userService.delete(user.getId());
        return ApiResponse.OK;
    }

    @PatchMapping
    public ApiResponse<?> updateUser(
            @LoginMember User user,
            @RequestBody @Valid UserRequest.updateDTO request) {
        if (user == null) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED);
        }
        UserResponse.UpdateResponse updateResponse = userService.updateUser(user.getId(), request);
        return ApiResponse.onSuccess(updateResponse);
    }

    @GetMapping("/reservations")
    public ApiResponse<?> getReservations(@LoginMember User user) {
        if (user == null) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED);
        }
        return ApiResponse.onSuccess(reservationService.userReservation(user.getId()));
    }
}
