package backend.WrappingWrapping.domain.meeting.repository;

import backend.WrappingWrapping.domain.meeting.Meeting;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

// MeetingRepository
@Repository
public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    List<Meeting> findByScheduledTimeBetween(LocalDateTime start, LocalDateTime end);

    List<Meeting> findByIsActive(boolean isActive);
}