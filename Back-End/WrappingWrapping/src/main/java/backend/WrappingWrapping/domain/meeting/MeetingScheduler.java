package backend.WrappingWrapping.domain.meeting;

import backend.WrappingWrapping.domain.meeting.service.MeetingService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MeetingScheduler {
    private final MeetingService meetingService;

    @Scheduled(fixedRate = 60000) // 매 분마다 확인
    public void activateMeetings() {
        List<Meeting> meetingsToActivate = meetingService.getMeetingsToActivateSoon();
        for (Meeting meeting : meetingsToActivate) {
            meetingService.activateMeeting(meeting.getId());
            System.out.println("[Scheduler] Activated meeting roomId: " + meeting.getId());
            // roomId를 기반으로 WebRTC signaling 로직에 등록하거나 토큰 발급 로직 추가 가능
        }
    }
}