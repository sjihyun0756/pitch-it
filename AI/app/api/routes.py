"""API 라우터 - API 엔드포인트 정의"""
from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from typing import Optional

from core.models import STTResponse, STTStatus, ReportRequest, ReportData
from core.service_manager import ServiceManager
from services.interview_processor import InterviewProcessor

# 라우터 생성
router = APIRouter()

# 서비스 매니저 및 면접 처리기 (전역)
service_manager: Optional[ServiceManager] = None
interview_processor: Optional[InterviewProcessor] = None


def initialize_services():
    """서비스 초기화"""
    global service_manager, interview_processor
    
    # 서비스 매니저 초기화
    service_manager = ServiceManager()
    service_manager.initialize_all_services()
    
    # 면접 처리기 초기화
    interview_processor = InterviewProcessor(service_manager)
    print("면접 처리 시스템 초기화 완료")


# ===== STT 관련 API =====
@router.get("/stt/test", response_model=STTStatus)
async def stt_status_check():
    """STT 서비스 상태 확인"""
    if not service_manager or not service_manager.stt_service:
        raise HTTPException(status_code=503, detail="STT 서비스가 초기화되지 않았습니다")
    
    return service_manager.stt_service.get_status()


@router.post("/stt/transcribe", response_model=STTResponse)
async def transcribe_audio_only(audio: UploadFile = File(...)):
    """음성 파일을 텍스트로 변환 (STT 단독 기능)"""
    if not service_manager or not service_manager.stt_service:
        raise HTTPException(status_code=503, detail="STT 서비스가 초기화되지 않았습니다")
    
    try:
        result = await service_manager.stt_service.transcribe_audio(audio)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ===== 리포트 관련 API =====
@router.post("/stt/report/generate", response_model=ReportData)
async def generate_report_only(request: ReportRequest):
    """텍스트를 리포트로 변환 (리포트 단독 기능)"""
    if not service_manager or not service_manager.report_generator:
        raise HTTPException(status_code=503, detail="리포트 생성 서비스가 초기화되지 않았습니다")
    
    if not service_manager.database_service:
        raise HTTPException(status_code=503, detail="데이터베이스 서비스가 초기화되지 않았습니다")
    
    try:
        # 리포트 생성
        result = await service_manager.report_generator.generate_report(request)
        
        # DB 저장 (필수)
        print("DB에 리포트 저장 중...")
        saved = await service_manager.database_service.save_report(result)
        
        if not saved:
            raise HTTPException(status_code=500, detail="리포트 DB 저장에 실패했습니다")
        
        print("DB 저장 완료")
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ===== 통합 API (핵심 기능) =====
@router.post("/stt/process-interview", response_model=ReportData)
async def process_interview_audio(
    audio: UploadFile = File(..., description="면접 음성 파일"),
    userId: int = Form(..., description="지원자 사용자 ID"),
    meetingAt: str = Form(..., description="회의시간"),
    job: str = Form(..., description="지원 직무"),
    mode: str = Form(..., description="면접 유형"),
    title: str = Form(..., description="회의방 제목"),
    situation: str = Form(..., description="문제 배경"),
    requirements: str = Form(..., description="문제 조건"),
    question: str = Form(..., description="문제 질문")
):
    """
    핵심 통합 기능: 면접 음성 파일 → 4단계 처리 → 완성된 평가 리포트
    
    전체 플로우:
    1. STT: 면접 음성 파일을 텍스트로 변환 (Whisper)
    2. 전처리: 음성인식 오류 자동 정정 (OpenAI GPT) 
    3. 리포트 생성: 정량적 면접 평가 리포트 생성 (OpenAI GPT)
    4. DB 저장: MySQL에 구조화된 데이터 저장
    
    Args:
        audio: 면접 음성 파일 (webm파일)
        userId: 지원자 사용자 ID
        meetingAt: 면접 시간 (2025-08-24 14:30:00 형식)
        job: 지원 직무 (개발, 금융, 경영 등)
        mode: 면접 유형 (PT, 기술면접, 인성면접 등)
        title: 회의방 제목
        situation: 문제 배경
        requirements: 문제 조건  
        question: 문제 질문
        
    Returns:
        ReportData: 생성된 면접 평가 리포트 (점수, 상세 평가, STAR 분석 포함)
    """
    if not interview_processor:
        raise HTTPException(status_code=503, detail="면접 처리 시스템이 초기화되지 않았습니다")
    
    # 면접 처리기에 위임
    return await interview_processor.process_interview(
        audio=audio,
        userId=userId,
        meetingAt=meetingAt,
        job=job,
        mode=mode,
        title=title,
        situation=situation,
        requirements=requirements,
        question=question
    )


# ===== 상태 확인 API =====
@router.get("/health")
async def health_check():
    """전체 서비스 상태 확인"""
    if not service_manager:
        return {"status": "error", "message": "서비스 매니저가 초기화되지 않았습니다"}
    
    return service_manager.get_health_status()