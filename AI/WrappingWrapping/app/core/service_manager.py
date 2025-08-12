"""서비스 매니저 - 모든 서비스 초기화 및 관리"""
from typing import Optional

from services.stt_service import STTService
from services.text_preprocessor import TextPreprocessor
from services.report_generator import ReportGenerator
from services.database_service import DatabaseService


class ServiceManager:
    # 서비스 초기화 및 관리 클래스
    
    def __init__(self):
        self.stt_service: Optional[STTService] = None
        self.text_preprocessor: Optional[TextPreprocessor] = None
        self.report_generator: Optional[ReportGenerator] = None
        self.database_service: Optional[DatabaseService] = None
    
    def initialize_all_services(self):
        #모든 서비스 초기화
        self._initialize_stt_service()
        self._initialize_text_preprocessor()
        self._initialize_report_generator()
        self._initialize_database_service()
        print("모든 서비스 초기화 완료")
    
    def _initialize_stt_service(self):
        #STT 서비스 초기화
        try:
            print("STT 서비스 로딩...")
            self.stt_service = STTService()
            print("STT 서비스 초기화 완료")
        except Exception as e:
            print(f"STT 서비스 초기화 실패: {e}")
            self.stt_service = None
    
    def _initialize_text_preprocessor(self):
        #텍스트 전처리 서비스 초기화
        try:
            print("텍스트 전처리 서비스 로딩...")
            self.text_preprocessor = TextPreprocessor()
            print("텍스트 전처리 서비스 초기화 완료")
        except Exception as e:
            print(f"텍스트 전처리 서비스 초기화 실패: {e}")
            self.text_preprocessor = None
    
    def _initialize_report_generator(self):
        #리포트 생성 서비스 초기화
        try:
            print("리포트 생성 서비스 로딩...")
            self.report_generator = ReportGenerator()
            print("리포트 생성 서비스 초기화 완료")
        except Exception as e:
            print(f"리포트 생성 서비스 초기화 실패: {e}")
            self.report_generator = None
    
    def _initialize_database_service(self):
        #데이터베이스 서비스 초기화
        try:
            print("데이터베이스 서비스 로딩...")
            self.database_service = DatabaseService()
            print("데이터베이스 서비스 초기화 완료")
        except Exception as e:
            print(f"데이터베이스 서비스 초기화 실패: {e}")
            self.database_service = None
    
    def get_health_status(self) -> dict:
        #전체 서비스 상태 확인
        stt_status = self.stt_service.get_status() if self.stt_service else {"status": "error", "message": "STT 서비스 미초기화"}
        preprocessor_status = {"status": "ok" if self.text_preprocessor else "error"}
        generator_status = {"status": "ok" if self.report_generator else "error"}
        database_status = {"status": "ok" if self.database_service else "error"}
        
        return {
            "status": "healthy",
            "services": {
                "stt": stt_status,
                "preprocessor": preprocessor_status,
                "generator": generator_status,
                "database": database_status
            }
        }