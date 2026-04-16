interface Env {
  OPENAI_API_KEY: string
}

interface RequestBody {
  photo: string
  height: string
  weight: string
}

interface StyleReport {
  bodyType: string
  summary: string
  recommended: string[]
  avoid: string[]
  items: string[]
  colors: string[]
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  if (!context.env.OPENAI_API_KEY) {
    return Response.json({ error: 'API 키가 설정되지 않았습니다.' }, { status: 500 })
  }

  const { photo, height, weight } = await context.request.json() as RequestBody

  if (!photo || !height || !weight) {
    return Response.json({ error: '필수 정보가 누락되었습니다.' }, { status: 400 })
  }

  const prompt = `키: ${height}cm, 몸무게: ${weight}kg인 사람의 퍼스널 스타일 컨설팅 보고서를 작성해주세요.

사진을 분석하여 아래 JSON 형식으로만 응답하세요. JSON 외 다른 텍스트는 포함하지 마세요.

{
  "bodyType": "체형 유형 (예: 역삼각형, 직사각형, 모래시계형 등 한 단어)",
  "summary": "이 체형의 스타일 방향성과 장점을 살리는 방법 (2~3문장)",
  "recommended": ["추천 스타일 키워드 1", "추천 스타일 키워드 2", "추천 스타일 키워드 3", "추천 스타일 키워드 4"],
  "avoid": ["피해야 할 스타일 1", "피해야 할 스타일 2", "피해야 할 스타일 3"],
  "items": ["추천 아이템 1", "추천 아이템 2", "추천 아이템 3", "추천 아이템 4", "추천 아이템 5"],
  "colors": ["어울리는 색상 1", "어울리는 색상 2", "어울리는 색상 3", "어울리는 색상 4"]
}`

  const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${context.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: '당신은 10년 경력의 전문 퍼스널 스타일리스트입니다. 사용자의 체형을 분석하고 실용적인 스타일 조언을 제공합니다.',
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: photo, detail: 'low' },
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
        },
      ],
      max_tokens: 800,
      response_format: { type: 'json_object' },
    }),
  })

  if (!openaiRes.ok) {
    const err = await openaiRes.text()
    console.error('OpenAI error:', err)
    return Response.json({ error: 'AI 분석 중 오류가 발생했습니다.' }, { status: 502 })
  }

  const data = await openaiRes.json() as { choices: { message: { content: string } }[] }
  const report: StyleReport = JSON.parse(data.choices[0].message.content)

  return Response.json({ report })
}
