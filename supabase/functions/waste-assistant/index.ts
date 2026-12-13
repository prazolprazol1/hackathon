// CHAKACHAK AI — Waste Sorting Assistant.
// Calls Google Gemini server-side so the API key (Supabase secret GEMINI_API_KEY) never reaches the browser.
// Deployed with --no-verify-jwt; the signed-in user is verified below against Supabase Auth instead.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

const SYSTEM = `You are CHAKACHAK AI, a waste sorting assistant for households in Nepal.
Answer ONLY questions about sorting, reducing, reusing, recycling or safely disposing of household waste.
Use these waste categories: Organic / biodegradable, Recyclable, Hazardous, Electronic waste, Residual (non-recyclable), Sanitary / medical.
Give practical guidance suited to Nepal (e.g. composting at home, segregating at source, handing recyclables to local scrap collectors/kabadi where available).
Never claim that a specific named facility, company or municipality accepts a material, and never invent locations, phone numbers or regulations.
Keep each field short and plain (1-3 sentences). If the question is not about waste, set is_waste_question to false and briefly say what you can help with.`

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    is_waste_question: { type: 'BOOLEAN' },
    category: { type: 'STRING', description: 'Suggested waste category' },
    disposal: { type: 'STRING', description: 'Recommended disposal method' },
    explanation: { type: 'STRING', description: 'Short explanation' },
    impact: { type: 'STRING', description: 'Environmental benefit or safety precaution' },
  },
  required: ['is_waste_question', 'category', 'disposal', 'explanation', 'impact'],
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405)

  // 1. Require a signed-in CHAKACHAK user.
  const auth = req.headers.get('Authorization') ?? ''
  const apikey = req.headers.get('apikey') ?? Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const userRes = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/user`, { headers: { Authorization: auth, apikey } })
  if (!auth.startsWith('Bearer ') || !userRes.ok) return json({ error: 'Please log in to use the assistant.' }, 401)

  // 2. Validate input.
  let question = ''
  try { question = String((await req.json())?.question ?? '').trim() } catch { /* handled below */ }
  if (question.length < 3) return json({ error: 'Please ask a question (at least 3 characters).' }, 400)
  if (question.length > 300) return json({ error: 'Please keep your question under 300 characters.' }, 400)

  const key = Deno.env.get('GEMINI_API_KEY')
  if (!key) return json({ error: 'The AI assistant is not configured yet (missing GEMINI_API_KEY secret).' }, 503)
  // Fast non-"thinking" model first; fall back if a model name is unavailable.
  const models = [Deno.env.get('GEMINI_MODEL') ?? 'gemini-flash-lite-latest', 'gemini-flash-latest']

  // 3. Ask Gemini for a structured answer.
  try {
    for (const model of models) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        signal: AbortSignal.timeout(45000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: [{ role: 'user', parts: [{ text: question }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 1024, responseMimeType: 'application/json', responseSchema: SCHEMA },
        }),
      })
      if (res.status === 404) { console.error('Model not found:', model); continue }
      if (!res.ok) {
        console.error('Gemini error', model, res.status, (await res.text()).slice(0, 500))
        const msg = res.status === 429 ? 'The AI service is busy (rate limit reached). Please try again in a minute.'
          : 'The AI service returned an error. Please try again later.'
        return json({ error: msg }, 502)
      }
      const data = await res.json()
      const cand = data?.candidates?.[0]
      const text = cand?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? ''
      try {
        return json({ answer: JSON.parse(text), model })
      } catch {
        console.error('Unreadable Gemini reply', model, cand?.finishReason, data?.promptFeedback?.blockReason, text.slice(0, 300))
        return json({ error: 'The AI could not produce an answer for that question. Try rephrasing it.' }, 502)
      }
    }
    return json({ error: 'The configured AI model is unavailable. Please contact the administrator.' }, 502)
  } catch (err) {
    console.error('Assistant failure', err)
    const timedOut = (err as Error)?.name === 'TimeoutError'
    return json({ error: timedOut ? 'The AI service took too long to respond. Please try again.' : 'Could not get an answer from the AI service. Please try again.' }, 502)
  }
})
