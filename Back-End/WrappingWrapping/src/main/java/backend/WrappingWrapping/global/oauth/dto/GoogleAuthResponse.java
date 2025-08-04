package backend.WrappingWrapping.global.oauth.dto;

import backend.WrappingWrapping.global.jwt.dto.TokenResponse.TokenDto;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class GoogleAuthResponse {
    private final GoogleUserInfo userInfo;
    private final TokenDto tokenDto;
}