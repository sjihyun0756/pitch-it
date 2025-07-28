package backend.WrappingWrapping.domain.report;

import backend.WrappingWrapping.domain.common.BaseRDBEntity;
import backend.WrappingWrapping.domain.member.User;
import jakarta.persistence.*;
import lombok.*;

import static jakarta.persistence.GenerationType.IDENTITY;
import static lombok.AccessLevel.PROTECTED;

@Entity
@NoArgsConstructor(access = PROTECTED)
@Getter
@ToString
public class Report extends BaseRDBEntity { // 생성/수정 시간 등을 포함하는 공통 엔티티 상속

    @Id
    @GeneratedValue(strategy = IDENTITY)
    @Column(name = "id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) // Report N개가 User 1명에게 연결됨
    @JoinColumn(name = "user_id", nullable = false) // 외래키 컬럼 이름 지정
    private User user;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Builder
    private Report(User user, String content) {
        this.user = user;
        this.content = content;
    }
}
