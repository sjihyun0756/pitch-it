package backend.WrappingWrapping.domain.meeting;

import backend.WrappingWrapping.domain.common.BaseRDBEntity;
import backend.WrappingWrapping.domain.member.User;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
public class Meeting extends BaseRDBEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;
    private LocalDateTime scheduledTime;

    @Setter
    private boolean isActive;

    @ManyToOne(fetch = FetchType.LAZY)
    private User creator;

    @ElementCollection(fetch = FetchType.EAGER)
    private List<Long> participantIds = new ArrayList<>();
}
