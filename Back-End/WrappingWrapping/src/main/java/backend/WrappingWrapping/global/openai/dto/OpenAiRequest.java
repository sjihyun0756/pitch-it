package backend.WrappingWrapping.global.openai.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

public abstract class OpenAiRequest {

    @Getter
    @AllArgsConstructor
    public static class ChatCompletion {
        private String model;
        private List<Message> messages;
        private double temperature;
    }

    @Getter
    @AllArgsConstructor
    public static class Message {
        private String role; // "user", "assistant", "system"
        private String content;
    }
}
