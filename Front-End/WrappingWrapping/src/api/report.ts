// src/api/report.ts
import apiController from '../api/apiController';

export interface Report {
  id: number;
  date: string; // → meetingAt 또는 createdAt
  job: string; // → job
  topic: string; // → title
  mode: string; // → mode
}

export interface PagedReports {
  items: Report[];
  totalPages: number;
  totalItems: number;
}

export async function getReports(
  page: number,
  size: number,
): Promise<PagedReports> {
  try {
    const res = await apiController({
      method: 'GET' as const,
      url: '/reports',
      params: { page: page - 1, size },
    });

    const result = res?.data?.result;
    const rawItems = Array.isArray(result?.reports) ? result.reports : [];

    const items: Report[] = rawItems.map((it: any) => ({
      id: it.id,
      date: it.meetingAt || it.createdAt || '', // 리스트에서 날짜 표시용
      job: it.job || '',
      topic: it.title || '',
      mode: it.mode || '',
    }));

    return {
      items,
      totalPages: result?.totalPages ?? 1,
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
    url: `/reports/${reportId}`,
  });
}
