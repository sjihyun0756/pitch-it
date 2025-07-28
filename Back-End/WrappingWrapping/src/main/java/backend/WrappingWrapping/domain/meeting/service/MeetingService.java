package backend.WrappingWrapping.domain.meeting.service;

import backend.WrappingWrapping.domain.meeting.Meeting;
import backend.WrappingWrapping.domain.meeting.repository.MeetingRepository;
import backend.WrappingWrapping.domain.member.User;
import backend.WrappingWrapping.domain.member.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MeetingService {
    private final MeetingRepository meetingRepository;
    private final UserRepository userRepository;


    public Meeting createMeeting(Meeting meeting) {
        meeting.setActive(false);
        return meetingRepository.save(meeting);
    }

    public void applyToMeeting(Long meetingId, Long userId) {
        Meeting meeting = meetingRepository.findById(meetingId).orElseThrow();
        meeting.getParticipantIds().add(userId);
        meetingRepository.save(meeting);
    }

    public List<Meeting> getUpcomingMeetings() {
        return meetingRepository.findByScheduledTimeBetween(LocalDateTime.now(), LocalDateTime.now().plusDays(1));
    }

    public void activateMeeting(Long meetingId) {
        Meeting meeting = meetingRepository.findById(meetingId).orElseThrow();
        meeting.setActive(true);
        meetingRepository.save(meeting);
    }

    public List<Meeting> getMeetingsToActivateSoon() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime tenMinutesLater = now.plusMinutes(10);
        return meetingRepository.findByScheduledTimeBetween(now, tenMinutesLater)
                .stream()
                .filter(m -> !m.isActive())
                .collect(Collectors.toList());
    }

    public List<User> getParticipants(Long meetingId) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new IllegalArgumentException("Meeting not found"));

        return meeting.getParticipantIds().stream()
                .map(userId -> userRepository.findById(userId)
                        .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId)))
                .collect(Collectors.toList());
    }

}