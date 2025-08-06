package backend.WrappingWrapping.global.subject.dto;

import org.springframework.stereotype.Component;

@Component
public class SubjectConverter {

    public SubjectResponse.GenerateResult toResponse(String subject) {
        return SubjectResponse.GenerateResult.builder()
                .subject(subject)
                .build();
    }
}
