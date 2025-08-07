"""리포트 생성 서비스 - OpenAI GPT 기반"""
import time
import json
from openai import AsyncOpenAI
from typing import Dict, Any
from tenacity import retry, stop_after_attempt, wait_exponential

from core.models import ReportRequest, ReportData
from core.config import get_settings


class ReportService:
    """OpenAI GPT 기반 리포트 생성 서비스"""
    
    def __init__(self):
        """리포트 서비스 초기화"""
        try:
            self.settings = get_settings()
            self.client = AsyncOpenAI(
                api_key=self.settings.openai_api_key,
                base_url=self.settings.openai_base_url
            )
            print("리포트 서비스 초기화 완료")
        except Exception as e:
            print(f"리포트 서비스 초기화 실패: {str(e)}")
            self.client = None
    
    async def generate_report(self, request: ReportRequest) -> ReportData:
        """
        회의 텍스트를 구조화된 리포트로 변환
        
        Args:
            request: 리포트 생성 요청
            
        Returns:
            ReportData: 생성된 리포트
        """
        start_time = time.time()
        
        try:
            print(f"리포트 생성 시작 - 사용자ID: {request.user_id}, 면접유형: {request.interview_type}")
            
            # GPT 프롬프트 생성
            prompt = self._create_prompt(request)
            
            # OpenAI API 호출
            gpt_response = await self._call_openai_api(prompt)
            
            # 응답 파싱
            report_data = self._parse_gpt_response(gpt_response, request)
            
            # 처리 시간 계산
            processing_time = time.time() - start_time
            report_data.processing_time = round(processing_time, 2)
            
            print(f"리포트 생성 완료 - 제목: {report_data.title}")
            
            return report_data
            
        except Exception as e:
            processing_time = time.time() - start_time
            print(f"리포트 생성 실패: {str(e)}")
            raise Exception(f"리포트 생성 중 오류: {str(e)}")
    
    def _create_prompt(self, request: ReportRequest) -> str:
        """면접 평가 프롬프트 생성"""
        # 면접 유형별 평가 기준 설정
        interview_criteria = {
            "PT": "발표 구성력, 논리적 전개력, 문제 분석 및 해결력",
            "기술면접": "기술적 정확성, 문제 해결 능력, 설계 사고력",
            "인성면접": "협업 능력, 리더십, 문제 상황 대처, 회사 적합성",
            "실무면접": "실무 경험, 프로젝트 이해도, 업무 수행 능력, 성과 창출",
            "general": "종합적 역량, 의사소통 능력, 문제 해결력, 전문성"
        }
        
        # 면접 유형에 따른 평가 기준
        criteria = interview_criteria.get(request.interview_type, interview_criteria["PT"])
        
        background_section = ""
        if request.background_material:
            background_section = f"""
                [제시문/배경자료]
                {request.background_material}
            """

        prompt = f"""
            당신은 20년 경력의 면접 평가 전문가이자 인사 컨설턴트입니다.

            [면접 정보]
            - 면접 유형: {request.interview_type}
            - 직무: {getattr(request, 'job_category', '개발자')}
            - 면접 질문: {request.question}
            - 주요 평가 기준: {criteria}
            {background_section}
            다음은 지원자의 답변입니다. 위 면접 정보를 바탕으로 이 답변을 분석하여 아래 항목에 따라 면접 평가 리포트를 작성하세요.

            [지원자 답변]
            {request.text}

            각 항목은 다음과 같은 기준에 따라 평가 및 피드백을 작성합니다:

            1. 논리성: 답변의 구조와 논리적 전개, 주제에 대한 이해도와 설명의 일관성 평가
            2. 문제점: 답변에서 드러나는 개념적/기술적 미흡점, 표현 방식의 문제점, 누락된 내용 지적
            3. STAR 기법: 지원자의 답변을 Situation(상황), Task(과제), Action(행동), Result(결과)로 구조화하여 분석
            4. 개선점: 답변의 내용, 방식, 전문성 등에 대한 구체적인 개선 조언
            5. 추가 예상 질문: 답변 내용을 바탕으로 {request.interview_type} 면접에서 실제로 나올 수 있는 심화 질문 3개 제시

            다음 JSON 형식으로 정확히 응답해주세요:

            {{
                "논리성": "논리성에 대한 평가 내용",
                "문제점": "문제점에 대한 지적 내용",
                "STAR 기법": {{
                    "Situation": "상황 설명",
                    "Task": "과제 설명", 
                    "Action": "행동 설명",
                    "Result": "결과 설명"
                }},
                "개선점": "개선점에 대한 조언 내용",
                "추가 예상 질문": [
                    "예상 질문 1",
                    "예상 질문 2",
                    "예상 질문 3"
                ]
            }}

            중요한 규칙:
            1. JSON 형식을 정확히 지켜주세요
            2. 모든 필드는 문자열 또는 문자열 배열이어야 합니다
            3. STAR 기법의 각 항목은 구체적으로 작성하세요
            4. 추가 예상 질문은 면접 유형에 맞게 반드시 3개를 작성하세요
            5. 면접 유형과 직무를 고려한 전문적인 평가를 제공하세요
            """
        return prompt
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=10)
    )
    
    
    async def _call_openai_api(self, prompt: str) -> str:
        """OpenAI API 호출 (재시도 로직 포함)"""
        try:
            response = await self.client.chat.completions.create(
                model=self.settings.openai_model,
                messages=[
                    {"role": "system", "content": "당신은 20년 경력의 면접 평가 전문가이자 인사 컨설턴트입니다. PT 발표를 정확하고 전문적으로 평가합니다."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=self.settings.openai_max_tokens,
                temperature=self.settings.openai_temperature,
                timeout=self.settings.openai_timeout
            )
            
            return response.choices[0].message.content
            
        except Exception as e:
            print(f"OpenAI API 호출 실패: {str(e)}")
            raise Exception(f"OpenAI API 호출 실패: {str(e)}")
    
    
    # ai로 생성된 리포트 파싱하는 부분 
    def _parse_gpt_response(self, gpt_response: str, request: ReportRequest) -> ReportData:
        """GPT 응답을 ReportData로 파싱 (PT 면접 평가 형식)"""
        try:
            # JSON 추출 
            json_start = gpt_response.find('{')
            json_end = gpt_response.rfind('}') + 1
            
            if json_start == -1 or json_end == 0:
                raise Exception("GPT 응답에서 JSON을 찾을 수 없습니다")
            
            json_content = gpt_response[json_start:json_end]
            parsed_data = json.loads(json_content)
            
            # STAR 기법 데이터 처리
            star_data = parsed_data.get("STAR 기법", {})
            star_formatted = [
                f"Situation: {star_data.get('Situation', 'N/A')}",
                f"Task: {star_data.get('Task', 'N/A')}", 
                f"Action: {star_data.get('Action', 'N/A')}",
                f"Result: {star_data.get('Result', 'N/A')}"
            ]
            
            return ReportData(
                user_id=request.user_id,
                interview_type=request.interview_type,
                job_category=request.job_category,
                question=request.question,
                title="면접 평가 리포트",
                summary=parsed_data.get("논리성", "평가 정보 없음"),
                key_points=[
                    f"논리성: {parsed_data.get('논리성', 'N/A')}",
                    f"문제점: {parsed_data.get('문제점', 'N/A')}",
                    f"개선점: {parsed_data.get('개선점', 'N/A')}"
                ],
                star_method=star_formatted,  # STAR 기법 분석
                additional_questions=parsed_data.get("추가 예상 질문", []),
                processing_time=0.0  # 나중에 설정됨
            )
            
        except json.JSONDecodeError as e:
            print(f"JSON 파싱 실패: {str(e)}")
            print(f"GPT 응답: {gpt_response}")
            raise Exception("GPT 응답을 파싱할 수 없습니다")
        except Exception as e:
            print(f"응답 처리 실패: {str(e)}")
            raise Exception(f"응답 처리 실패: {str(e)}")
    
