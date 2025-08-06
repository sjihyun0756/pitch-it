package backend.WrappingWrapping.global.subject.service;

import backend.WrappingWrapping.domain.prompt.Prompt;
import backend.WrappingWrapping.domain.prompt.PromptService;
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
    public final PromptService promptService;

    public SubjectResponse.GenerateResult getSubject(SubjectRequest.Request request) {
        Prompt promptTemplate = promptService.findByMode(request.getModeType());
        String prompt = String.format(promptTemplate.getPromptText(), request.getJobCategory());

        List<Message> messages = List.of(
                new Message("system", "너는 실제 기업의 면접관이다."),
                new Message("user", prompt)
        );

        String subject = openAiClient.sendChatRequest(messages, 0.7);

        return subjectConverter.toResponse(subject);
    }
}
