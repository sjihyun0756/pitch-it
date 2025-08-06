package backend.WrappingWrapping.global.subject.controller;


import backend.WrappingWrapping.global.subject.dto.SubjectRequest;
import backend.WrappingWrapping.global.subject.dto.SubjectResponse;
import backend.WrappingWrapping.global.subject.service.SubjectService;
import backend.WrappingWrapping.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/subject")
@RequiredArgsConstructor
public class SubjectController {
    private final SubjectService subjectService;

    @PostMapping
    public ApiResponse<SubjectResponse.GenerateResult> createSubject(@RequestBody SubjectRequest.Request request) {
        return ApiResponse.onSuccess(subjectService.getSubject(request));
    }
}
