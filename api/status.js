import { handleCors, setCors } from './_utils.js';

export default function handler(req, res) {
  if (handleCors(req, res)) return;
  setCors(res);

  // In serverless, we can't track server-side state.
  // The frontend tracks initialisation itself, so just confirm the endpoint is live.
  res.json({ initialized: true });
}
