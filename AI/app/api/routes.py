"""API 라우터 - 모든 엔드포인트 정의"""
from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from typing import Optional

from core.models import STTResponse, STTStatus, ReportRequest, ReportData
from services.stt_service import STTService
from services.report_service import ReportService
from services.database_service import DatabaseService

# 라우터 생성
router = APIRouter()

# 서비스 인스턴스 (전역)
stt_service: Optional[STTService] = None
report_service: Optional[ReportService] = None
database_service: Optional[DatabaseService] = None


def initialize_services():
    """서비스 초기화"""
    global stt_service, report_service, database_service
    
    # STT 서비스 초기화
    try:
        print("STT 서비스 로딩...")
        stt_service = STTService()
        print("STT 서비스 초기화 완료")
    except Exception as e:
        print(f"STT 서비스 초기화 실패: {e}")
        stt_service = None
    
    # 리포트 서비스 초기화
    try:
        print("리포트 서비스 로딩...")
        report_service = ReportService()
        print("리포트 서비스 초기화 완료")
    except Exception as e:
        print(f"리포트 서비스 초기화 실패: {e}")
        report_service = None
    
    # 데이터베이스 서비스 초기화
    try:
        print("데이터베이스 서비스 로딩...")
        database_service = DatabaseService()
        print("데이터베이스 서비스 초기화 완료")
    except Exception as e:
        print(f"데이터베이스 서비스 초기화 실패: {e}")
        database_service = None


# ===== STT 관련 API =====
@router.get("/api/v1/stt/test", response_model=STTStatus)
async def stt_status_check():
    """STT 서비스 상태 확인"""
    if not stt_service:
        raise HTTPException(status_code=503, detail="STT 서비스가 초기화되지 않았습니다")
    
    return stt_service.get_status()


@router.post("/api/v1/stt/transcribe", response_model=STTResponse)
async def transcribe_audio_only(audio: UploadFile = File(...)):
    """음성 파일을 텍스트로 변환 (STT 단독 기능)"""
    if not stt_service:
        raise HTTPException(status_code=503, detail="STT 서비스가 초기화되지 않았습니다")
    
    try:
        result = await stt_service.transcribe_audio(audio)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ===== 리포트 관련 API =====
@router.post("/api/v1/report/generate", response_model=ReportData)
async def generate_report_only(request: ReportRequest):
    """텍스트를 리포트로 변환 (리포트 단독 기능)"""
    if not report_service:
        raise HTTPException(status_code=503, detail="리포트 서비스가 초기화되지 않았습니다")
    
    if not database_service:
        raise HTTPException(status_code=503, detail="데이터베이스 서비스가 초기화되지 않았습니다")
    
    try:
        # 리포트 생성
        result = await report_service.generate_report(request)
        
        # DB 저장 (필수)
        print("DB에 리포트 저장 중...")
        saved = await database_service.save_report(result)
        
        if not saved:
            raise HTTPException(status_code=500, detail="리포트 DB 저장에 실패했습니다")
        
        print("DB 저장 완료")
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ===== 통합 API (핵심 기능) =====
@router.post("/api/v1/process-interview", response_model=ReportData)
async def process_interview_audio(
    audio: UploadFile = File(..., description="면접 음성 파일"),
    user_id: int = Form(..., description="지원자 사용자 ID"),
    interview_type: str = Form(default="PT", description="면접 유형 (PT, 기술면접, 인성면접, 실무면접 등)"),
    job_category: str = Form(default="개발자", description="지원 직무"),
    question: str = Form(..., description="면접 질문"),
    background_material: str = Form(..., description="제시문(배경자료)"),
    language: str = Form(default="ko", description="언어 설정")
):
    """
    핵심 통합 기능: 음성 파일 → STT → GPT → 면접 평가 리포트 생성
    
    전체 플로우:
    1. 면접 음성 파일을 텍스트로 변환 (Whisper STT)
    2. 텍스트를 구조화된 면접 평가 리포트로 변환 (OpenAI GPT)
    3. 결과 응답 반환
    
    Args:
        audio: 면접 음성 파일 (mp3, wav, m4a 등)
        user_id: 지원자 사용자 ID (DB 저장용)
        meeting_type: 면접 유형 (PT, 기술면접, 인성면접, 실무면접 등)
        job_category: 지원 직무 (소프트웨어 개발자, 데이터 분석가 등)
        question: 면접 질문
        background_material: 제시문(배경자료) - 선택사항
        language: 언어 설정 (ko, en)
        
    Returns:
        ReportData: 생성된 구조화된 면접 평가 리포트
    """
    # 서비스 상태 확인
    if not stt_service:
        raise HTTPException(status_code=503, detail="STT 서비스가 초기화되지 않았습니다")
    
    if not report_service:
        raise HTTPException(status_code=503, detail="리포트 서비스가 초기화되지 않았습니다")
    
    try:
        print(f"면접 평가 처리 시작 - UserID: {user_id}, 타입: {interview_type}")
        
        # 1단계: STT (음성 → 텍스트)
        print("1️ 음성을 텍스트로 변환 중...")
        stt_result = await stt_service.transcribe_audio(audio)
        text = stt_result.text
        
        print(f"변환된 텍스트 길이: {len(text)}자")
        
        # 2단계: 리포트 생성 (텍스트 → 구조화된 리포트)
        print("2️ 텍스트를 면접 평가 리포트로 변환 중...")
        report_request = ReportRequest(
            text=text,
            user_id=user_id,
            interview_type=interview_type,
            job_category=job_category,
            question=question,
            background_material=background_material,
            language=language
        )
        
        report_result = await report_service.generate_report(report_request)
        
        # 3단계: DB 저장 (필수)
        if not database_service:
            raise HTTPException(status_code=503, detail="데이터베이스 서비스가 초기화되지 않았습니다")
        
        print("3️리포트를 DB에 저장 중...")
        saved = await database_service.save_report(report_result)
        
        if not saved:
            raise HTTPException(status_code=500, detail="리포트 DB 저장에 실패했습니다")
        
        print("DB 저장 완료")
        
        print(f"면접 평가 처리 완료 - 제목: {report_result.title}")
        return report_result
        
    except Exception as e:
        error_msg = f"면접 평가 처리 중 오류 발생: {str(e)}"
        print(f"{error_msg}")
        raise HTTPException(status_code=500, detail=error_msg)


# ===== 상태 확인 API =====
@router.get("/health")
async def health_check():
    """전체 서비스 상태 확인"""
    stt_status = stt_service.get_status() if stt_service else {"status": "error", "message": "STT 서비스 미초기화"}
    report_status = {"status": "ok" if report_service else "error"}
    
    return {
        "status": "healthy",
        "services": {
            "stt": stt_status,
            "report": report_status
        }
    }