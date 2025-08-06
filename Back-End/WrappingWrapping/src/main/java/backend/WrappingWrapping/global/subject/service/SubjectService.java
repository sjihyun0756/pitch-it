package backend.WrappingWrapping.global.subject.service;

import backend.WrappingWrapping.global.openai.OpenAiClient;
import backend.WrappingWrapping.global.openai.dto.OpenAiRequest.Message;
import backend.WrappingWrapping.global.subject.dto.SubjectConverter;
import backend.WrappingWrapping.global.subject.dto.SubjectRequest;
import backend.WrappingWrapping.global.subject.dto.SubjectResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class SubjectService {
    public final SubjectConverter subjectConverter;
    public final OpenAiClient openAiClient;

    public SubjectResponse.GenerateResult getSubject(SubjectRequest.Request request) {
        String prompt = buildPrompt(request.getJobCategory());

        List<Message> messages = List.of(
                new Message("system", "너는 실제 기업의 면접관이다."),
                new Message("user", prompt)
        );

        String subject = openAiClient.sendChatRequest(messages, 0.7);

        return subjectConverter.toResponse(subject);
    }

    private String buildPrompt(String jobCategory) {
        return String.format("""
            당신은 기업의 면접관입니다.

            '%s' 직무 지원자에게 실제 면접에서 제시할 PT 과제를 구성하세요.
            단, 매번 성능 최적화만 반복하지 않도록 다음 조건을 고려하여 다양한 기술적 주제를 활용하세요:
        
            - 성능 저하, 대용량 트래픽 대응, 데이터 정합성, 장애 복구, 보안 위협 대응, 테스트 자동화, 아키텍처 개선, API 설계, 인프라 이슈, 협업 실패 등 현실적인 문제 중 하나 이상을 기반으로 구성하세요.
            - 무작위로 다양한 기술 영역을 선정하되, 실무에서 충분히 발생할 수 있는 상황이어야 합니다.

            아래 형식에 따라, 실무에서 발생할 수 있는 구체적인 시스템 문제 상황을 제시하고,
            이에 대해 지원자가 성능 저하 원인을 분석하고, 개선 방안을 도출하며,
            제안한 방안을 선택한 이유를 종합적으로 설명할 수 있도록 하나의 과제로 통합해 제시하세요.

            다음 조건을 반드시 지키세요:

            1. [문제 상황]은 실무에서 실제로 발생할 수 있는 기술적 이슈를 기반으로 최소 300자 이상으로 상세히 서술할 것
            2. [제약 조건 및 배경] 항목을 포함하여 시스템의 제약, 데이터 구조, API 형태 등을 구체적으로 설명할 것
            3. [PT 주제]는 하나의 문장으로 문제 해결 전반(원인 분석, 개선 방안, 선택 이유 설명)을 유도하는 문장으로 작성할 것
            4. 모든 출력은 아래 형식만 따를 것. 다른 문장은 포함하지 말 것
            5. 주제는 완결된 문장이어야 하며, 괄호, 따옴표, 메타태그 없이 직접적으로 표현해주세요.

            출력 형식:

            [문제 상황]
            (500자 이상)

            [제약 조건 및 배경]
            - 조건1
            - 조건2
            ...

            [PT 주제]
            (~하세요)
        """, jobCategory);
    }

}
