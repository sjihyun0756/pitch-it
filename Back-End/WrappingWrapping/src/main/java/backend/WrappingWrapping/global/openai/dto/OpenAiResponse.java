package backend.WrappingWrapping.global.openai.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;

import java.util.List;

public abstract class OpenAiResponse {

    @Getter
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class ChatCompletion {
        private List<Choice> choices;

        @Getter
        @JsonIgnoreProperties(ignoreUnknown = true)
        public static class Choice {
            private Message message;
        }

        @Getter
        @JsonIgnoreProperties(ignoreUnknown = true)
        public static class Message {
            private String role;
            private String content;
        }
    }
}
