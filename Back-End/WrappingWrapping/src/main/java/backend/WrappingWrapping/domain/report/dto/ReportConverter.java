package backend.WrappingWrapping.domain.report.dto;


import backend.WrappingWrapping.domain.report.Report;
import org.springframework.stereotype.Component;

@Component
public class ReportConverter {
    public ReportResponse.DetailListDTO toListResponse(Report report){
        return ReportResponse.DetailListDTO.builder()
                .id(report.getId())
                .nickname(report.getUser().getNickname())
                .content(report.getContent())
                .createdAt(report.getCreatedAt())
                .build();
    }

    public ReportResponse.DetailInfoDTO toDetailResponse(Report report) {
        return ReportResponse.DetailInfoDTO.builder()
                .id(report.getId())
                .nickname(report.getUser().getNickname())
                .content(report.getContent())
                .createdAt(report.getCreatedAt())
//                .updatedAt(report.getUpdatedAt())
                .build();
    }

}
