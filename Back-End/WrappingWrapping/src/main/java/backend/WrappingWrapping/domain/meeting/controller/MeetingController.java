package backend.WrappingWrapping.domain.meeting.controller;

import backend.WrappingWrapping.domain.meeting.Meeting;
import backend.WrappingWrapping.domain.meeting.service.MeetingService;
import backend.WrappingWrapping.domain.member.User;
import backend.WrappingWrapping.global.auth.LoginMember;
import backend.WrappingWrapping.response.ApiResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/meetings")
public class MeetingController {
    private final MeetingService meetingService;

    @PostMapping
    public ApiResponse<?> create(@RequestBody Meeting meeting) {
        return ApiResponse.onSuccess(meetingService.createMeeting(meeting));
    }

    @GetMapping("/meeting/join/{roomId}")
    public String joinMeeting(@PathVariable Long roomId, Model model, @LoginMember User user) {
        List<User> participants = meetingService.getParticipants(roomId);

        Long myId = user.getId();
        Long targetKey = participants.stream()
                .filter(p -> !p.getId().equals(myId))
                .map(User::getId)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("상대방이 없습니다."));

        model.addAttribute("roomId", roomId);
        model.addAttribute("myKey", myId);
        model.addAttribute("targetKey", targetKey);

        return "meeting";
    }


    @PostMapping("/{meetingId}/apply")
    public ApiResponse<?> apply(@PathVariable Long meetingId, @LoginMember User user) {
        meetingService.applyToMeeting(meetingId, user.getId());
        return ApiResponse.OK;
    }

    @GetMapping("/upcoming")
    public ApiResponse<?> getUpcomingMeetings() {
        return ApiResponse.onSuccess(meetingService.getUpcomingMeetings());
    }
}