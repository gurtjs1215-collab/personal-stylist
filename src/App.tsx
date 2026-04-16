import { useState, useRef } from 'react'
import './App.css'

function App() {
  const [photo, setPhoto] = useState<string | null>(null)
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setPhoto(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    // TODO: 스타일 추천 로직 연결
    alert(`분석 시작!\n키: ${height}cm  체중: ${weight}kg`)
  }

  const isReady = photo && height && weight

  return (
    <div className="page">
      {/* 헤더 */}
      <header className="header">
        <div className="header-inner">
          <span className="logo-icon">✦</span>
          <span className="logo-text">Personal Stylist</span>
        </div>
      </header>

      {/* 메인 */}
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

            {/* 제출 버튼 */}
            <button
              type="submit"
              className={`submit-btn ${isReady ? 'ready' : ''}`}
              disabled={!isReady}
            >
              스타일 추천 받기
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default App
