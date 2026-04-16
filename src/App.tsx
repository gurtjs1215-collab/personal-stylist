import { useState, useRef } from 'react'
import './App.css'

interface StyleReport {
  bodyType: string
  summary: string
  recommended: string[]
  avoid: string[]
  items: string[]
  colors: string[]
}

// 사진을 최대 800px로 리사이즈 후 base64 반환
function resizeImage(dataUrl: string, maxWidth = 800): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.src = dataUrl
  })
}

function App() {
  const [photo, setPhoto] = useState<string | null>(null)
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState<StyleReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setPhoto(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!photo || !height || !weight) return

    setLoading(true)
    setError(null)

    try {
      const resized = await resizeImage(photo)
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photo: resized, height, weight }),
      })
      const data = await res.json() as { report?: StyleReport; error?: string }
      if (!res.ok || data.error) throw new Error(data.error ?? '분석 실패')
      setReport(data.report!)
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setReport(null)
    setError(null)
    setPhoto(null)
    setHeight('')
    setWeight('')
  }

  const isReady = photo && height && weight

  // ── 결과 화면 ──
  if (report) {
    return (
      <div className="page">
        <header className="header">
          <div className="header-inner">
            <span className="logo-icon">✦</span>
            <span className="logo-text">Personal Stylist</span>
          </div>
          <button className="back-btn" onClick={handleReset}>← 다시 분석</button>
        </header>

        <main className="main">
          <div className="result-card">
            {/* 상단 요약 */}
            <div className="result-hero">
              <div className="body-type-badge">{report.bodyType}</div>
              <p className="result-summary">{report.summary}</p>
            </div>

            <div className="result-sections">
              {/* 추천 스타일 */}
              <section className="result-section">
                <h2 className="result-section-title">
                  <span className="section-icon good">✓</span> 추천 스타일
                </h2>
                <ul className="tag-list">
                  {report.recommended.map((item) => (
                    <li key={item} className="tag tag-good">{item}</li>
                  ))}
                </ul>
              </section>

              {/* 피해야 할 스타일 */}
              <section className="result-section">
                <h2 className="result-section-title">
                  <span className="section-icon bad">✕</span> 피해야 할 스타일
                </h2>
                <ul className="tag-list">
                  {report.avoid.map((item) => (
                    <li key={item} className="tag tag-bad">{item}</li>
                  ))}
                </ul>
              </section>

              {/* 추천 아이템 */}
              <section className="result-section">
                <h2 className="result-section-title">
                  <span className="section-icon item">●</span> 추천 아이템
                </h2>
                <ul className="item-list">
                  {report.items.map((item) => (
                    <li key={item} className="item-row">{item}</li>
                  ))}
                </ul>
              </section>

              {/* 어울리는 색상 */}
              <section className="result-section">
                <h2 className="result-section-title">
                  <span className="section-icon color">◆</span> 어울리는 색상
                </h2>
                <ul className="tag-list">
                  {report.colors.map((c) => (
                    <li key={c} className="tag tag-color">{c}</li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </main>
      </div>
    )
  }

  // ── 입력 화면 ──
  return (
    <div className="page">
      <header className="header">
        <div className="header-inner">
          <span className="logo-icon">✦</span>
          <span className="logo-text">Personal Stylist</span>
        </div>
      </header>

      <main className="main">
        <div className="card">
          <h1 className="title">나만의 스타일 찾기</h1>
          <p className="subtitle">
            사진과 체형 정보를 입력하면 맞춤 스타일을 추천해 드려요
          </p>

          <form onSubmit={handleSubmit} className="form">
            {/* 사진 업로드 */}
            <section className="section">
              <label className="section-label">내 사진</label>
              <div
                className={`photo-upload ${photo ? 'has-photo' : ''}`}
                onClick={() => fileInputRef.current?.click()}
              >
                {photo ? (
                  <>
                    <img src={photo} alt="업로드된 사진" className="photo-preview" />
                    <div className="photo-overlay">
                      <span>사진 변경</span>
                    </div>
                  </>
                ) : (
                  <div className="photo-placeholder">
                    <div className="upload-icon">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                    </div>
                    <p className="upload-text">사진을 업로드하세요</p>
                    <p className="upload-hint">JPG, PNG · 최대 10MB</p>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </section>

            {/* 키 / 몸무게 */}
            <section className="section">
              <label className="section-label">체형 정보</label>
              <div className="body-inputs">
                <div className="input-group">
                  <label className="input-label" htmlFor="height">키</label>
                  <div className="input-wrapper">
                    <input
                      id="height"
                      type="number"
                      min={100}
                      max={250}
                      placeholder="170"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      className="input"
                    />
                    <span className="input-unit">cm</span>
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label" htmlFor="weight">몸무게</label>
                  <div className="input-wrapper">
                    <input
                      id="weight"
                      type="number"
                      min={20}
                      max={200}
                      placeholder="60"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      className="input"
                    />
                    <span className="input-unit">kg</span>
                  </div>
                </div>
              </div>
            </section>

            {error && <p className="error-msg">{error}</p>}

            <button
              type="submit"
              className={`submit-btn ${isReady && !loading ? 'ready' : ''}`}
              disabled={!isReady || loading}
            >
              {loading ? (
                <span className="loading-inner">
                  <span className="spinner" /> 분석 중...
                </span>
              ) : (
                '스타일 추천 받기'
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default App
