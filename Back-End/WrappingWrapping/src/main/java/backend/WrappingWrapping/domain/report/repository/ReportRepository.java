package backend.WrappingWrapping.domain.report.repository;

import backend.WrappingWrapping.domain.report.Report;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    Page<Report> findByUserId(Long userId, Pageable pageable);
}
