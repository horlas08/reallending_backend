import { computeUserRisk } from '../risk.service';

jest.mock('../../client', () => ({
  __esModule: true,
  default: {
    kyc: { findUnique: jest.fn().mockResolvedValue({ status: 'VERIFIED' }) },
    creditReport: { findFirst: jest.fn().mockResolvedValue({ score: 700 }) },
    payrollInfo: { findUnique: jest.fn().mockResolvedValue({ salary: '200000.00' }) },
    loan: { count: jest.fn().mockResolvedValue(0) }
  }
}));

describe('risk.service', () => {
  it('computes risk output shape', async () => {
    const out = await computeUserRisk(1);
    expect(out).toHaveProperty('score');
    expect(out).toHaveProperty('category');
    expect(typeof out.maxAmount).toBe('number');
    expect(out).toHaveProperty('interestRange');
    expect(out.interestRange).toHaveProperty('min');
    expect(out.interestRange).toHaveProperty('max');
  });
});
