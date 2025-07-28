package backend.WrappingWrapping.domain.report.service;


import backend.WrappingWrapping.domain.report.Report;
import backend.WrappingWrapping.domain.report.dto.ReportConverter;
import backend.WrappingWrapping.domain.report.dto.ReportResponse;
import backend.WrappingWrapping.domain.report.repository.ReportRepository;
import backend.WrappingWrapping.response.exception.GeneralException;
import backend.WrappingWrapping.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository repository;
    private final ReportConverter reportConverter;

    @Transactional
    public List<ReportResponse.DetailListDTO> getReportList(Long userId) {
        List<Report> reports = repository.findByUserId(userId);
        List<ReportResponse.DetailListDTO> result = new ArrayList<>();
        for (Report report : reports) {
            ReportResponse.DetailListDTO dto = reportConverter.toListResponse(report);
            result.add(dto);
        }
        return result;
    }

    @Transactional
    public ReportResponse.DetailInfoDTO getReportDetail(Long id, Long userId){
        Report report = repository.findById(id)
                .orElseThrow(() -> new GeneralException(ErrorStatus.REPORT_NOT_FOUND));

        if (!report.getUser().getId().equals(userId)) {
            throw new GeneralException(ErrorStatus.FORBIDDEN);
        }
        return reportConverter.toDetailResponse(report);
    }

    @Transactional
    public void delete(Long id, Long userId){
        Report report = repository.findById(id)
                .orElseThrow(() -> new GeneralException(ErrorStatus.REPORT_NOT_FOUND));

        if (!report.getUser().getId().equals(userId)) {
            throw new GeneralException(ErrorStatus.FORBIDDEN);
        }
        repository.deleteById(id);
    }
}