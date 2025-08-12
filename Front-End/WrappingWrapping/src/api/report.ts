// src/api/report.ts
import apiController from '../api/apiController';

export interface Report {
  id: number;
  date: string; // YY-MM-DD 로 변환된 문자열 (예: 25-08-12)
  job: string;
  topic: string; // title
  mode: string;
  question?: string; // PT 주제
}

export interface PagedReports {
  items: Report[];
  totalPages: number;
  totalItems: number;
}

// ISO → "YY-MM-DD" (예: 2025-08-12T14:30:00 → 25-08-12)
function formatDate(isoString: string): string {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return ''; // 파싱 실패 대비
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export async function getReports(
  page: number,
  size: number,
): Promise<PagedReports> {
  try {
    const res = await apiController({
      method: 'GET' as const,
      url: '/reports', // ✅ baseURL에 /api/v1 포함 가정
      params: { page: Math.max(0, page - 1), size },
    });

    const result = res?.data?.result;
    const rawItems = Array.isArray(result?.reports) ? result.reports : [];

    const items: Report[] = rawItems.map((it: any) => ({
      id: Number(it?.id),
      date: formatDate(it?.meetingAt || it?.createdAt || ''), // ✅ 포맷 적용
      job: String(it?.job ?? ''),
      topic: String(it?.title ?? ''),
      mode: String(it?.mode ?? ''),
      question: it?.question != null ? String(it.question) : undefined, // ✅ PT 주제
    }));

    return {
      items,
      totalPages: Number(result?.totalPages ?? 1) || 1,
      totalItems: items.length,
    };
  } catch (error) {
    console.error('getReports API 에러:', error);
    throw error;
  }
}

export async function deleteReport(reportId: number): Promise<void> {
  await apiController({
    method: 'DELETE' as const,
    url: `/reports/${reportId}`, // ✅ 동일 기준
  });
}
