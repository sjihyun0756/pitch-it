package backend.WrappingWrapping.domain.reservation.controller;

import backend.WrappingWrapping.domain.member.User;
import backend.WrappingWrapping.domain.reservation.dto.ReservationRequest;
import backend.WrappingWrapping.domain.reservation.service.ReservationService;
import backend.WrappingWrapping.global.auth.LoginMember;
import backend.WrappingWrapping.response.ApiResponse;
import backend.WrappingWrapping.response.exception.GeneralException;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/reservations")
public class ReservationController {
    private final ReservationService reservationService;

    @GetMapping
    public ApiResponse<?> getReservations(
            @RequestParam(required = false) String job,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @PageableDefault(size = 12, sort = "scheduledTime", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ApiResponse.onSuccess(reservationService.search(job, date, pageable));
    }

    @GetMapping("/test/{reservation_id}")
    public ApiResponse<?> test(@PathVariable("reservation_id") Long reservationId) {
        reservationService.activateReservation(reservationId);
        return ApiResponse.onSuccess(reservationId);
    }

    @PostMapping
    public ApiResponse<?> create(@RequestBody ReservationRequest.CreateDTO reservation, @LoginMember User user) {
        try {
            reservationService.createReservation(reservation, user);
            return ApiResponse.OK;
        } catch (GeneralException e) {
            return ApiResponse.onFailure(e.getErrorStatus(), e.getMessage());
        }
    }

    @DeleteMapping("/delete/{reservation_id}")
    public ApiResponse<?> delete(@PathVariable("reservation_id") Long reservation_id, @LoginMember User user) {
        try {
            reservationService.delete(reservation_id, user.getId());
            return ApiResponse.OK;
        } catch (GeneralException e) {
            return ApiResponse.onFailure(e.getErrorStatus(), e.getMessage());
        }
    }

    @PostMapping("/{reservation_id}")
    public ApiResponse<?> apply(@PathVariable Long reservation_id, @LoginMember User user) {
        reservationService.applyToReservation(reservation_id, user.getId());
        return ApiResponse.OK;
    }

    @GetMapping("/upcoming")
    public ApiResponse<?> getUpcomingReservations() {
        return ApiResponse.onSuccess(reservationService.getUpcomingReservations());
    }

    @GetMapping("/order/{reservation_id}")
    public ApiResponse<?> getOrder(@PathVariable Long reservation_id) {
        return ApiResponse.onSuccess(reservationService.getOrder(reservation_id));
    }

    @GetMapping("{reservation_id}")
    public ApiResponse<?> getParticipants(@PathVariable Long reservation_id, @LoginMember User user) {
        return ApiResponse.onSuccess(reservationService.getParticipants(reservation_id));
    }

    @GetMapping("detail/{reservation_id}")
    public ApiResponse<?> getDetailParticipants(@PathVariable Long reservation_id, @LoginMember User user) {
        return ApiResponse.onSuccess(reservationService.getDetailParticipants(reservation_id));
    }
}