package backend.WrappingWrapping.domain.reservation.dto;

import backend.WrappingWrapping.domain.member.User;
import backend.WrappingWrapping.domain.reservation.Reservation;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class ReservationConverter {
    public static ReservationResponse.DetailInfoList toDetailInfoList(List<Reservation> reservations, int totalPage) {
        List<ReservationResponse.DetailInfo> detailInfos = reservations.stream()
                .map(reservation -> ReservationResponse.DetailInfo.builder()
                        .id(reservation.getId())
                        .title(reservation.getTitle())
                        .scheduledTime(reservation.getScheduledTime())
                        .jobCategory(reservation.getJob().toString())
                        .modeType(reservation.getMode().toString())
                        .isActive(reservation.isActive())
                        .build())
                .collect(Collectors.toList());
        return ReservationResponse.DetailInfoList.builder()
                .detailInfoList(detailInfos)
                .totalPage(totalPage)
                .build();
    }

    public static ReservationResponse.SimpleInfoList toSimpleInfoList(List<Reservation> reservations) {
        List<ReservationResponse.SimpleInfo> simpleInfos = reservations.stream()
                .map(reservation -> ReservationResponse.SimpleInfo.builder()
                        .id(reservation.getId())
                        .title(reservation.getTitle())
                        .scheduledTime(reservation.getScheduledTime())
                        .jobCategory(reservation.getJob().toString())
                        .modeType(reservation.getMode().toString())
                        .build())
                .collect(Collectors.toList());
        return ReservationResponse.SimpleInfoList.builder()
                .simpleInfoList(simpleInfos)
                .build();
    }

    public static ReservationResponse.SimpleParticipantsList toSimpleParticipantsList(List<Long> ids) {
        return ReservationResponse.SimpleParticipantsList.builder()
                .participantIds(ids)
                .build();
    }

    public static ReservationResponse.OrderList toOrderList(List<Long> ids) {
        return ReservationResponse.OrderList.builder()
                .order(ids)
                .build();
    }

    public static ReservationResponse.DetailParticipantsList toDetailParticipantsList(List<User> users) {
        List<ReservationResponse.DetailParticipantInfo> participants = users.stream()
                .map(user -> ReservationResponse.DetailParticipantInfo.builder()
                        .id(user.getId())
                        .nickname(user.getNickname())
                        .build())
                .collect(Collectors.toList());
        return ReservationResponse.DetailParticipantsList.builder()
                .participants(participants)
                .build();
    }
}
