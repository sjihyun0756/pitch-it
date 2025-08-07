"""데이터베이스 서비스 - MySQL 연결 및 리포트 저장"""
import aiomysql
import json
from typing import Optional
from core.models import ReportData
from core.config import get_settings


class DatabaseService:
    """MySQL 데이터베이스 서비스"""
    
    def __init__(self):
        """데이터베이스 서비스 초기화"""
        self.settings = get_settings()
        self.pool: Optional[aiomysql.Pool] = None
    
    async def create_pool(self):
        """MySQL 연결 풀 생성"""
        try:
            self.pool = await aiomysql.create_pool(
                host=self.settings.db_host,
                port=self.settings.db_port,
                user=self.settings.db_user,
                password=self.settings.db_password,
                db=self.settings.db_name,
                charset='utf8mb4',
                autocommit=True,
                maxsize=10,
                minsize=1
            )
            print("MySQL 연결 풀 생성 완료")
        except Exception as e:
            print(f"MySQL 연결 풀 생성 실패: {e}")
            self.pool = None
    
    async def close_pool(self):
        """MySQL 연결 풀 종료"""
        if self.pool:
            self.pool.close()
            await self.pool.wait_closed()
            print("MySQL 연결 풀 종료")
    
    async def save_report(self, report_data: ReportData) -> bool:
        """
        면접 평가 리포트를 DB에 저장
        
        Args:
            report_data: 저장할 리포트 데이터
            
        Returns:
            bool: 저장 성공 여부
        """
        if not self.pool:
            await self.create_pool()
        
        if not self.pool:
            print("DB 연결 실패로 리포트 저장 불가")
            return False
        
        try:
            # ReportData를 JSON으로 변환
            report_json = report_data.model_dump_json()
            
            async with self.pool.acquire() as conn:
                async with conn.cursor() as cursor:
                    # 프론트에서 user_id가 숫자로 들어옴 (BIGINT 타입)
                    user_id = report_data.user_id
                    
                    # INSERT 쿼리 실행
                    query = """
                    INSERT INTO report (user_id, content, created_at, updated_at) 
                    VALUES (%s, %s, NOW(), NOW())
                    """
                    
                    await cursor.execute(query, (user_id, report_json))
                    
                    # 삽입된 행의 ID 가져오기
                    report_id = cursor.lastrowid
                    
                    print(f"리포트 DB 저장 완료 - ID: {report_id}, UserID: {user_id}")
                    return True
                    
        except Exception as e:
            print(f"리포트 DB 저장 실패: {e}")
            return False
    
    async def get_report(self, report_id: int) -> Optional[dict]:
        """
        리포트 조회
        
        Args:
            report_id: 리포트 ID
            
        Returns:
            dict: 리포트 데이터 (JSON 파싱된 상태)
        """
        if not self.pool:
            await self.create_pool()
        
        if not self.pool:
            return None
        
        try:
            async with self.pool.acquire() as conn:
                async with conn.cursor() as cursor:
                    query = """
                    SELECT id, user_id, content, created_at, updated_at 
                    FROM report 
                    WHERE id = %s
                    """
                    
                    await cursor.execute(query, (report_id,))
                    row = await cursor.fetchone()
                    
                    if row:
                        return {
                            'id': row[0],
                            'user_id': row[1],
                            'content': json.loads(row[2]),  # JSON 파싱
                            'created_at': row[3],
                            'updated_at': row[4]
                        }
                    
                    return None
                    
        except Exception as e:
            print(f"리포트 조회 실패: {e}")
            return None