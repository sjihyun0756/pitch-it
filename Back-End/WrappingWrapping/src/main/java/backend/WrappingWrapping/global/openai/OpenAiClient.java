package backend.WrappingWrapping.global.openai;

import backend.WrappingWrapping.global.openai.dto.OpenAiRequest;
import backend.WrappingWrapping.global.openai.dto.OpenAiResponse;
import backend.WrappingWrapping.response.exception.GeneralException;
import backend.WrappingWrapping.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@Component
@RequiredArgsConstructor
public class OpenAiClient {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${openai.api.key}")
    private String apiKey;

    @Value("${openai.api.model}")
    private String model;

    public String sendChatRequest(List<OpenAiRequest.Message> messages, double temperature) {
        String url = "https://api.openai.com/v1/chat/completions";

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        OpenAiRequest.ChatCompletion request = new OpenAiRequest.ChatCompletion(model, messages, temperature);
        HttpEntity<OpenAiRequest.ChatCompletion> entity = new HttpEntity<>(request, headers);

        try {
            ResponseEntity<OpenAiResponse.ChatCompletion> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    entity,
                    OpenAiResponse.ChatCompletion.class
            );

            return response.getBody()
                    .getChoices()
                    .get(0)
                    .getMessage()
                    .getContent()
                    .trim();

        } catch (Exception e) {
            throw new GeneralException(ErrorStatus.INTERNAL_SERVER_ERROR, "OpenAI API 호출 실패", e);
        }
    }

}
