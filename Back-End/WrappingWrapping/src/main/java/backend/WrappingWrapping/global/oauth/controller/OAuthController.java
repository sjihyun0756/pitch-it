package backend.WrappingWrapping.global.oauth.controller;

import backend.WrappingWrapping.global.jwt.dto.TokenReissueRequest;
import backend.WrappingWrapping.global.jwt.dto.TokenResponse.TokenDto;
import backend.WrappingWrapping.global.oauth.service.GoogleOAuthService;
import backend.WrappingWrapping.response.ApiResponse;
import backend.WrappingWrapping.response.status.ErrorStatus;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth/google")
@RequiredArgsConstructor
public class OAuthController {
    private final GoogleOAuthService googleOAuthService;

    @GetMapping("/login")
    public ApiResponse<String> getGoogleLoginUrl() {
        String url = googleOAuthService.getGoogleLoginUrl();
        System.out.println("Google Login Url: " + url);
        return ApiResponse.onSuccess(url);
    }


    @GetMapping("/callback")
    public ApiResponse<TokenDto> googleCallback(@RequestParam String code) {
        TokenDto jwtTokens = googleOAuthService.processGoogleLogin(code);
        System.out.println("Google Login Tokens: " + jwtTokens);
        return ApiResponse.onSuccess(jwtTokens);
    }

    @PostMapping("/reissue")
    public ApiResponse<TokenDto> reissue(@RequestBody TokenReissueRequest request) {
        return ApiResponse.onSuccess(googleOAuthService.reissueAccessToken(request));
    }

    @PostMapping("/logout")
    public ApiResponse<?> logout(HttpServletRequest request) {
        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            return ApiResponse.onFailure(ErrorStatus.INVALID_TOKEN, "Authorization 헤더가 잘못되었습니다.");
        }

        String accessToken = header.replace("Bearer ", "");
        googleOAuthService.logout(accessToken);

        return ApiResponse.OK;
    }
}
