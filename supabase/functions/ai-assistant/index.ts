// MedChain AI Health Assistant — Supabase Edge Function (Deno).
//
// Proxies requests to Groq's OpenAI-compatible chat API so the GROQ_API_KEY
// stays server-side (never shipped to the browser). Called from the app via
// `supabase.functions.invoke('ai-assistant', { body })`.
//
// Deploy:  supabase functions deploy ai-assistant
// Secret:  supabase secrets set GROQ_API_KEY=your_key

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

const DISCLAIMER =
  'This is general information to help you understand your records — it is not a diagnosis. Always confirm with your doctor before acting on it.'

const SYSTEM_PROMPT =
  'You are MedChain\'s health assistant. Explain medical records, lab results and health terms in clear, plain, reassuring language for a layperson. Be concise (a short paragraph, or a few bullet points). Flag any lab value outside its normal range and suggest discussing it with a doctor. Never give a definitive diagnosis or prescribe. You complement, not replace, a professional.'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    const apiKey = Deno.env.get('GROQ_API_KEY')
    if (!apiKey) {
      return json({ error: 'GROQ_API_KEY not configured' }, 500)
    }

    const { mode, question, record } = await req.json()

    let userContent
    if (mode === 'explain' && record) {
      userContent =
        `Explain this medical record to the patient in plain language.\n\n` +
        JSON.stringify(record, null, 2)
    } else {
      userContent = String(question || '').slice(0, 2000)
    }
    if (!userContent) return json({ error: 'Empty request' }, 400)

    const groqRes = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.4,
        max_tokens: 700,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent },
        ],
      }),
    })

    if (!groqRes.ok) {
      const detail = await groqRes.text()
      return json({ error: `Groq API error: ${groqRes.status}`, detail }, 502)
    }

    const data = await groqRes.json()
    const text = data.choices?.[0]?.message?.content?.trim() || ''
    return json({ text, disclaimer: DISCLAIMER })
  } catch (err) {
    return json({ error: err.message || 'Unexpected error' }, 500)
  }
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}
