import express from 'express';

const router = express.Router();

/*
 * Meta / WhatsApp Cloud API webhook verification token.
 * Set WEBHOOK_VERIFY_TOKEN in the environment to override this value.
 */
const VERIFY_TOKEN =
  process.env.WEBHOOK_VERIFY_TOKEN ||
  'e089759d3629ea48faecde014dc508c13cc595b6e7cdaab5';

/* =========================================================
   WEBHOOK VERIFICATION (Meta sends a GET request)
========================================================= */

router.get('/', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook verified successfully');
    return res.status(200).send(challenge);
  }

  console.warn('Webhook verification failed', {
    mode,
    token,
  });

  return res.sendStatus(403);
});

/* =========================================================
   WEBHOOK EVENTS (Meta sends POST requests)
========================================================= */

router.post('/', (req, res) => {
  // Always acknowledge quickly so Meta does not retry.
  res.sendStatus(200);

  try {
    console.log(
      'Webhook event received:',
      JSON.stringify(req.body, null, 2)
    );
  } catch (error) {
    console.error('Webhook event error:', error.message);
  }
});

export default router;
