package backend.WrappingWrapping.global.oauth.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Getter
@NoArgsConstructor
@ToString
public class GoogleUserInfo {
    private String email;
    private String name;

    @JsonCreator
    public GoogleUserInfo(
            @JsonProperty("email") String email,
            @JsonProperty("name") String name) {
        this.email = email;
        this.name = name;
    }
}
