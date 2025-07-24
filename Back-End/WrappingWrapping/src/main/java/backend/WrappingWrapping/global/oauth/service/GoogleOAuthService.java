package backend.WrappingWrapping.global.oauth.service;

import backend.WrappingWrapping.domain.member.User;
import backend.WrappingWrapping.domain.member.repository.UserRepository;
import backend.WrappingWrapping.global.jwt.JwtTokenProvider;
import backend.WrappingWrapping.global.jwt.dto.TokenReissueRequest;
import backend.WrappingWrapping.global.jwt.dto.TokenResponse.TokenDto;
import backend.WrappingWrapping.global.oauth.dto.GoogleTokenResponse;
import backend.WrappingWrapping.global.oauth.dto.GoogleUserInfo;
import backend.WrappingWrapping.response.exception.GeneralException;
import backend.WrappingWrapping.response.status.ErrorStatus;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

@Service
@RequiredArgsConstructor
public class GoogleOAuthService {

    @Value("${spring.security.oauth2.client.registration.google.client-id}")
    private String GOOGLE_CLIENT_ID;

    @Value("${spring.security.oauth2.client.registration.google.client-secret}")
    private String GOOGLE_CLIENT_SECRET;

    @Value("${spring.security.oauth2.client.registration.google.redirect-uri}")
    private String REDIRECT_URI;

    private final RestTemplate restTemplate;
    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;

    public String getGoogleLoginUrl() {
        System.out.println(REDIRECT_URI);
        return UriComponentsBuilder.fromUriString("https://accounts.google.com/o/oauth2/v2/auth")
                .queryParam("client_id", GOOGLE_CLIENT_ID)
                .queryParam("redirect_uri", REDIRECT_URI)
                .queryParam("response_type", "code")
                .queryParam("scope", "email profile")
                .queryParam("access_type", "offline") // refreshToken 발급
                .build().toUriString();
    }

    private GoogleTokenResponse requestAccessToken(String code) {
        String tokenRequestUrl = "https://oauth2.googleapis.com/token";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
        params.add("code", code);
        params.add("client_id", GOOGLE_CLIENT_ID);
        params.add("client_secret", GOOGLE_CLIENT_SECRET);
        params.add("redirect_uri", REDIRECT_URI);
        params.add("grant_type", "authorization_code");

        HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(params, headers);

        return restTemplate.postForObject(tokenRequestUrl, request, GoogleTokenResponse.class);
    }


    private GoogleUserInfo requestUserInfo(String accessToken) {
        String userInfoUrl = "https://www.googleapis.com/oauth2/v2/userinfo";

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        HttpEntity<Void> request = new HttpEntity<>(headers);

        ResponseEntity<GoogleUserInfo> response = restTemplate.exchange(
                userInfoUrl,
                HttpMethod.GET,
                request,
                GoogleUserInfo.class
        );

        return response.getBody();
    }


    public TokenDto processGoogleLogin(String code) {
        // 1. code -> accessToken 받기
        GoogleTokenResponse tokenResponse = requestAccessToken(code);

        // 2. accessToken -> 유저 정보 받기
        GoogleUserInfo userInfo = requestUserInfo(tokenResponse.getAccessToken());

        Optional<User> optionalUser = userRepository.findByEmail(userInfo.getEmail());

        // 3. 존재하는 회원이면 token 발급
        if (optionalUser.isPresent()) {
            return jwtTokenProvider.generateToken(optionalUser.get().getId());
        }

        // 존재하지 않는 회원이면 예외 던지면서 사용자 정보도 result로 넘김
        Map<String, Object> result = Map.of(
                "email", userInfo.getEmail(),
                "name", userInfo.getName()
        );

        throw new GeneralException(ErrorStatus.MEMBER_NOT_REGISTERED_BY_GOOGLE, result);
    }


    public TokenDto reissueAccessToken(TokenReissueRequest request) {
        return jwtTokenProvider.reissue(request.getRefreshToken());
    }

    public void logout(String accessToken) {
        jwtTokenProvider.logout(accessToken);
    }
}
