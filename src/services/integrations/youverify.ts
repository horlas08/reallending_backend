import axios from 'axios';
import config from '../../config/config';

function headers() {
  return {
    Authorization: `Bearer ${config.youverify.apiKey}`,
    'Content-Type': 'application/json'
  };
}

export async function verifyBVN(bvn: string) {
  if (!config.youverify.apiKey || !config.youverify.baseUrl) return { mock: true, valid: true, bvn };
  const url = `${config.youverify.baseUrl.replace(/\/$/, '')}/bvn/verify`;
  const res = await axios.post(url, { bvn }, { headers: headers() });
  const valid = !!res.data?.data?.is_valid || !!res.data?.valid || res.status === 200;
  return { valid, raw: res.data } as any;
}

export async function verifyNIN(nin: string) {
  if (!config.youverify.apiKey || !config.youverify.baseUrl) return { mock: true, valid: true, nin };
  const url = `${config.youverify.baseUrl.replace(/\/$/, '')}/nin/verify`;
  const res = await axios.post(url, { nin }, { headers: headers() });
  const valid = !!res.data?.data?.is_valid || !!res.data?.valid || res.status === 200;
  return { valid, raw: res.data } as any;
}

export async function verifyPhone(phone: string) {
  if (!config.youverify.apiKey || !config.youverify.baseUrl) return { mock: true, valid: true, phone };
  const url = `${config.youverify.baseUrl.replace(/\/$/, '')}/phone/verify`;
  const res = await axios.post(url, { phone }, { headers: headers() });
  const valid = !!res.data?.data?.is_valid || !!res.data?.valid || res.status === 200;
  return { valid, raw: res.data } as any;
}

export async function verifyAddress(address: string) {
  if (!config.youverify.apiKey || !config.youverify.baseUrl) return { mock: true, valid: true, address };
  const url = `${config.youverify.baseUrl.replace(/\/$/, '')}/address/verify`;
  const res = await axios.post(url, { address }, { headers: headers() });
  const valid = !!res.data?.data?.is_valid || !!res.data?.valid || res.status === 200;
  return { valid, raw: res.data } as any;
}
