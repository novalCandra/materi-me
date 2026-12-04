const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
const VALID_DIFFICULTY = ['easy', 'medium', 'hard']

const FOCUS_AREAS = [
  'developer experience and AI-assisted workflows',
  'observability, reliability, and incident response',
  'performance budgets and edge computing',
  'security, privacy, and software supply-chain safety',
  'cost efficiency and sustainable engineering',
  'accessibility and inclusive product design',
  'real-time data pipelines and analytics',
  'platform engineering, automation, and CI/CD',
  'retrieval-augmented AI and multi-agent systems',
  'offline-first and resilient client experiences',
]

const INDUSTRIES = [
  'fintech',
  'healthtech',
  'logistics',
  'education',
  'climate tech',
  'e-commerce',
  'media and streaming',
  'developer tools',
  'cybersecurity',
  'public sector',
]

const COMPANY_SIZES = [
  'an early-stage startup',
  'a mid-size product team',
  'an enterprise platform group',
  'an open-source maintainer team',
]

const CONSTRAINTS = [
  'a tight five-day deadline',
  'a legacy system that cannot be rewritten',
  'strict privacy and compliance requirements',
  'a small team with a limited budget',
  'high traffic and strict reliability requirements',
  'a gradual rollout with feature flags',
]

const SYSTEM_PROMPT =
  'You are a senior software engineering mentor who tracks the current tech industry. You write concise, realistic, hands-on project briefs for developers practicing a specific role. You always respond with a single valid JSON object and no markdown fences.'

function todayLabel() {
  return new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function pick(items) {
  return items[Math.floor(Math.random() * items.length)]
}

function buildPrompt(
  role,
  { today, focus, industry, companySize, constraint, previousTitle, webSearch },
) {
  return `Create a brand-new practice project brief for the role: "${role.role}".
Role focus: ${role.description}
Today's date: ${today}.

Requirements for the brief:
- Reflect the current tech landscape and trends from the last 6-12 months. Avoid outdated tools or generic CRUD exercises.
- Give this brief a fresh angle centered on: ${focus}.
- Set the scenario at ${companySize} in ${industry}, with ${constraint}.
- Do not reuse or closely paraphrase this previous brief: "${previousTitle}".
- Vary the company, scenario, stack, and constraints from previous generations.
- Keep it doable in roughly 3-5 hours by one developer.
- "title" must be 4-9 words.
- "difficulty" must be exactly one of: easy, medium, hard.
- "case" must be 2-3 sentences describing a realistic business or engineering problem.
- "newMaterial" must contain exactly 4 concise, current skills or tools the developer will learn.
- "requirements" must contain exactly 3 concrete implementation requirements.
- "acceptanceCriteria" must contain exactly 3 measurable, testable completion criteria.
${webSearch ? '- Use the provided web search results to ground the brief in current tools, versions, and practices.' : ''}
- Return ONLY this JSON shape:
{
  "title": "string",
  "difficulty": "easy|medium|hard",
  "case": "string",
  "newMaterial": ["string", "string", "string", "string"],
  "requirements": ["string", "string", "string"],
  "acceptanceCriteria": ["string", "string", "string"]
}`
}

function extractJson(text) {
  if (Array.isArray(text)) {
    return extractJson(
      text
        .map((part) => (typeof part === 'string' ? part : part?.text || part?.content || ''))
        .join(''),
    )
  }
  if (text && typeof text === 'object') {
    const candidate = text.brief || text.projectBrief || text.project || text
    return candidate && (candidate.title || candidate.case || candidate.requirements)
      ? candidate
      : null
  }
  if (typeof text !== 'string') return null

  let candidate = text.trim()
  const fenced = candidate.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced) candidate = fenced[1].trim()

  const start = candidate.indexOf('{')
  const end = candidate.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) return null

  const json = candidate.slice(start, end + 1)
  const attempts = [
    json,
    json.replace(/,\s*([}\]])/g, '$1'),
    json.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"),
    json.replace(/,\s*([}\]])/g, '$1').replace(/[“”]/g, '"').replace(/[‘’]/g, "'"),
  ]

  for (const attempt of attempts) {
    try {
      const parsed = JSON.parse(attempt)
      if (!parsed || typeof parsed !== 'object') continue
      const candidate = parsed.brief || parsed.projectBrief || parsed.project || parsed
      if (
        candidate &&
        typeof candidate === 'object' &&
        (candidate.title || candidate.case || candidate.requirements)
      ) {
        return candidate
      }
    } catch {
      /* try the next repair */
    }
  }
  return null
}

function getContent(data) {
  const choice = data?.choices?.[0]
  const message = choice?.message
  const content = message?.content

  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === 'string' ? part : part?.text || part?.content || ''))
      .join('')
  }
  if (content && typeof content === 'object') {
    return content.text || content.content || JSON.stringify(content)
  }
  if (typeof choice?.text === 'string') return choice.text
  if (typeof message?.reasoning === 'string') return message.reasoning
  return ''
}

function stringArray(value, fallback, size) {
  let source = []
  if (Array.isArray(value)) {
    source = value
  } else if (typeof value === 'string') {
    source = value.split(/\n|;|,/)
  }
  if (!source.length) source = fallback

  const cleaned = source.map((item) => String(item).trim()).filter(Boolean)
  while (cleaned.length < size) {
    cleaned.push(fallback[cleaned.length] || fallback[fallback.length - 1] || '')
  }
  return cleaned.slice(0, size).filter(Boolean)
}

function normalizeBrief(parsed, role) {
  const source = parsed?.brief || parsed?.projectBrief || parsed?.project || parsed || {}
  const difficulty = String(source?.difficulty || '').toLowerCase()
  return {
    title: String(source?.title || role.title).slice(0, 120),
    difficulty: VALID_DIFFICULTY.includes(difficulty) ? difficulty : 'medium',
    case: String(source?.case || role.case),
    newMaterial: stringArray(source?.newMaterial, role.newMaterial, 4),
    requirements: stringArray(source?.requirements, role.requirements, 3),
    acceptanceCriteria: stringArray(source?.acceptanceCriteria, role.acceptanceCriteria, 3),
  }
}

function friendlyError(status, message) {
  if (status === 401) return 'Invalid OpenRouter API key. Update it in Settings.'
  if (status === 402) return 'OpenRouter credits are exhausted. Add credits or choose a free model.'
  if (status === 403) return 'This OpenRouter model or key is not permitted for this request.'
  if (status === 404) return 'The selected OpenRouter model was not found. Try another model.'
  if (status === 429) return 'OpenRouter rate limit reached. Please try again in a moment.'
  if (status >= 500) return 'OpenRouter is having trouble right now. Please try again shortly.'
  return message || 'OpenRouter request failed. Please try again.'
}

async function requestCompletion({
  apiKey,
  model,
  prompt,
  signal,
  jsonMode,
  temperature,
  webSearch,
}) {
  const body = {
    model: model || 'openrouter/free',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature,
    max_tokens: 4000,
  }

  const plugins = []
  if (jsonMode) {
    body.response_format = { type: 'json_object' }
    plugins.push({ id: 'response-healing' })
  }
  if (webSearch) {
    plugins.push({ id: 'web', max_results: 3 })
  }
  if (plugins.length) body.plugins = plugins

  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'https://localhost',
      'X-Title': 'Role Spinner AI',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    let raw = ''
    try {
      raw = await response.text()
    } catch {
      raw = ''
    }
    let detail = ''
    try {
      const payload = JSON.parse(raw)
      detail = payload?.error?.message || payload?.message || ''
    } catch {
      detail = raw
    }
    detail = String(detail || '').slice(0, 300)
    const error = new Error(friendlyError(response.status, detail))
    error.status = response.status
    error.detail = detail
    throw error
  }

  return response.json()
}

export async function generateBrief({ role, apiKey, model, signal, webSearch = false }) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Add your OpenRouter API key in Settings to generate AI briefs.')
  }

  const prompt = buildPrompt(role, {
    today: todayLabel(),
    focus: pick(FOCUS_AREAS),
    industry: pick(INDUSTRIES),
    companySize: pick(COMPANY_SIZES),
    constraint: pick(CONSTRAINTS),
    previousTitle: role.aiBrief?.title || role.title,
    webSearch,
  })

  const attempts = [
    { jsonMode: true, temperature: 0.7 },
    { jsonMode: false, temperature: 0.55 },
  ]

  let data = null
  let parsed = null
  let lastError = null

  for (let index = 0; index < attempts.length; index += 1) {
    const attempt = attempts[index]
    try {
      data = await requestCompletion({
        apiKey,
        model,
        prompt,
        signal,
        webSearch,
        ...attempt,
      })
    } catch (error) {
      lastError = error
      if (error?.name === 'AbortError') throw error
      if ([401, 402, 403, 429].includes(error.status)) throw error
      if (index === attempts.length - 1) throw error
      continue
    }

    parsed = extractJson(getContent(data))
    if (parsed) break

    const finishReason = data?.choices?.[0]?.finish_reason
    console.warn('[Role Spinner AI] Unparseable OpenRouter response', {
      model: data?.model || model,
      finishReason,
      content: String(getContent(data)).slice(0, 800),
    })
    lastError =
      finishReason === 'length'
        ? new Error('The model ran out of tokens before it finished the JSON.')
        : new Error('The model returned text that was not valid JSON.')
  }

  if (!parsed) {
    const finishReason = data?.choices?.[0]?.finish_reason
    const reason =
      finishReason === 'length'
        ? 'The model ran out of tokens before it finished the JSON (reasoning models often do this).'
        : 'The model returned text that was not valid JSON.'
    const error = new Error(
      `${reason} Please generate again or choose a different model in Settings.`,
    )
    error.status = data ? 200 : lastError?.status
    error.detail = lastError?.detail || ''
    throw error
  }

  return {
    brief: normalizeBrief(parsed, role),
    meta: {
      model: data?.model || model || 'openrouter/free',
      generatedAt: new Date().toISOString(),
      usage: data?.usage || null,
      webSearch: Boolean(webSearch),
    },
  }
}
