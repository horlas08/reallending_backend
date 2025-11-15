import axios from 'axios';
import config from '../../config/config';

export async function fetchReportByBvn(bvn: string) {
  if (!config.crc.apiKey || !config.crc.baseUrl) {
    // Fallback mock if not configured
    return { mock: true, bvn, score: 650, grade: 'B', fraudFlag: false, loans: [] };
  }
  const url = `${config.crc.baseUrl.replace(/\/$/, '')}/reports`;
  const res = await axios.post(
    url,
    { bvn },
    { headers: { Authorization: `Bearer ${config.crc.apiKey}`, 'Content-Type': 'application/json' } }
  );
  return res.data;
}
