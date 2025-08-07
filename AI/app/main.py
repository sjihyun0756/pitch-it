"""FastAPI 메인 애플리케이션"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from core.config import get_settings
from api.routes import router, initialize_services


@asynccontextmanager
async def lifespan(app: FastAPI):
    """애플리케이션 생명주기 관리"""
    
    # 서비스 초기화
    initialize_services()
    
    yield
    print("AI 통합 서버 종료")


# FastAPI 앱 생성
app = FastAPI(
    title="AI 통합 회의 리포트 시스템",
    description="""
    핵심 기능: 음성 파일을 업로드하면 STT → GPT → 회의 리포트까지 한번에 생성

    ## 주요 특징
    - Whisper STT: 음성을 정확한 텍스트로 변환
    - OpenAI GPT: 텍스트를 구조화된 회의록으로 변환  
    - 통합 플로우: 한 번의 API 호출로 전체 과정 처리
    - Spring 연동: 결과를 자동으로 Spring 서버로 전송

    ## 사용법
    1. 통합 처리: `/api/v1/process-meeting` - 음성 파일 → 완성된 회의록
    2. 개별 처리: STT만, 리포트 생성만 따로 사용 가능
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# 설정 로드 #.env 읽어오기 
settings = get_settings()

# CORS 미들웨어 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# api/routes.py 內 router 객체 등록 
app.include_router(router)


# 루트 엔드포인트
@app.get("/")
async def root():
    """서비스 소개 및 상태"""
    return {
        "service": "AI 통합 회의 리포트 시스템",
        "version": "1.0.0",
        "description": "음성 파일 → STT → GPT → 회의 리포트를 한번에 생성하는 통합 서비스",
        "features": [
            "Whisper STT (음성 → 텍스트)",
            "OpenAI GPT (텍스트 → 구조화된 리포트)",
            "통합 플로우 (한번에 처리)",
            "Spring 서버 연동"
        ],
        "main_endpoint": "/api/v1/process-interview",
        "docs": "/docs",
        "health": "/health"
    }


# 서버 실행 (개발용)
if __name__ == "__main__":
    import uvicorn
    
    print(f"""
    서버 시작 설정:
    - Host: {settings.host}
    - Port: {settings.port}
    - Environment: {settings.environment}
    - Docs: http://{settings.host}:{settings.port}/docs
    """)
    
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=True if settings.environment == "development" else False
    )