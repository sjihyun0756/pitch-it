package backend.WrappingWrapping.domain.report.dto;


import backend.WrappingWrapping.domain.member.User;
import backend.WrappingWrapping.domain.report.Report;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
public class ReportConverter {
    public ReportResponse.DetailListResponse toListResponse(List<Report> reports, int totalPages) {
        List<ReportResponse.DetailListDTO> reportDTOs = reports.stream()
                .map(report -> ReportResponse.DetailListDTO.builder()
                        .id(report.getId())
                        .nickname(
                                Optional.ofNullable(report.getUser())
                                        .map(User::getNickname)
                                        .orElse("닉네임 없음")
                        )
                        .content(report.getContent())
                        .createdAt(report.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        return ReportResponse.DetailListResponse.builder()
                .reports(reportDTOs)
                .totalPages(totalPages)
                .build();
    }


    public ReportResponse.DetailInfoDTO toDetailResponse(Report report) {
        return ReportResponse.DetailInfoDTO.builder()
                .id(report.getId())
                .nickname(
                        Optional.ofNullable(report.getUser())
                                .map(User::getNickname)
                                .orElse("닉네임 없음")
                )
                .content(report.getContent())
                .createdAt(report.getCreatedAt())
                .build();
    }
}
