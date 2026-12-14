/**
 * Google Cloud Run functions / Cloud Functions (2nd gen) entry point.
 *   gcloud functions deploy lexicon-translate --gen2 --runtime=nodejs20 --region=europe-north1 \
 *     --source=server/translate --entry-point=translate --trigger-http --allow-unauthenticated \
 *     --set-secrets=GOOGLE_TRANSLATE_API_KEY=lexicon-translate-key:latest \
 *     --set-env-vars=ALLOWED_ORIGINS=https://paleyka.github.io
 * The function framework passes Express-style req/res objects.
 */
import { fromEnv } from './core.mjs';

const translator = fromEnv();

export async function translate(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim();
  const out = await translator.handle({ method: req.method, path: req.path || '/', body: req.body, origin: req.headers.origin, ip });
  res.status(out.status).set(out.headers).send(out.body);
}
