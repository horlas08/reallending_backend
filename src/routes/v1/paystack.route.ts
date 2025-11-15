import express from 'express';
import { verifyWebhookSignature, recordEvent } from '../../services/paystack.service';

const router = express.Router();

router.post('/webhook', express.json({ type: '*/*' }), async (req, res) => {
  try {
    const signature = req.get('x-paystack-signature') || undefined;
    const rawBody = JSON.stringify(req.body || {});
    const ok = verifyWebhookSignature(rawBody, signature);
    if (!ok) return res.status(401).json({ message: 'Invalid signature' });

    await recordEvent(req.body);
    return res.status(200).json({ received: true });
  } catch (e) {
    return res.status(500).json({ message: 'Webhook error' });
  }
});

export default router;
