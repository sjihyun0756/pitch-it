package backend.WrappingWrapping.global.subject.service;

import backend.WrappingWrapping.domain.prompt.Prompt;
import backend.WrappingWrapping.domain.prompt.PromptService;
import backend.WrappingWrapping.global.openai.OpenAiClient;
import backend.WrappingWrapping.global.openai.dto.OpenAiResponse;
import backend.WrappingWrapping.global.subject.dto.SubjectConverter;
import backend.WrappingWrapping.global.subject.dto.SubjectRequest;
import backend.WrappingWrapping.global.subject.dto.SubjectResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class SubjectService {
    public final SubjectConverter subjectConverter;
    public final OpenAiClient openAiClient;
    public final PromptService promptService;
    private final ObjectMapper objectMapper;

    public SubjectResponse.GenerateResult getSubject(SubjectRequest.Request request) {
        Prompt promptTemplate = promptService.findByMode(request.getModeType());
        String prompt = String.format(promptTemplate.getPromptText(), request.getJobCategory());

        String raw = openAiClient.sendChatRequest(prompt);

        OpenAiResponse response;
        try {
            response = objectMapper.readValue(raw, OpenAiResponse.class);
        } catch (Exception e) {
            throw new RuntimeException("subject 파싱 실패", e);
        }

        if (response.getChoices() == null || response.getChoices().isEmpty()) {
            throw new RuntimeException("OpenAI 응답이 비어 있습니다.");
        }

        String subject = response.getChoices().get(0).getMessage().getContent();

        return subjectConverter.toResponse(subject);

    }

}
