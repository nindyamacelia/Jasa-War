'use client'

import React, { useEffect, useRef, useState } from 'react'

export function AdminLoginBrand() {
  const eyesRef = useRef<SVGSVGElement | null>(null)
  const [pupil, setPupil] = useState({ x: 0, y: 0 })
  const [isBlinking, setIsBlinking] = useState(false)
  const [isPasswordFocused, setIsPasswordFocused] = useState(false)

  // Kedua pupil mengikuti arah kursor mouse
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!eyesRef.current) return
      const rect = eyesRef.current.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2

      const dx = e.clientX - centerX
      const dy = e.clientY - centerY
      const angle = Math.atan2(dy, dx)
      const maxX = 6.5
      const maxY = 2.8
      const factor = Math.min(1, Math.hypot(dx, dy) / 220)

      setPupil({
        x: Math.cos(angle) * maxX * factor,
        y: Math.sin(angle) * maxY * factor,
      })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Animasi kedip otomatis
  useEffect(() => {
    const interval = window.setInterval(() => {
      setIsBlinking(true)
      window.setTimeout(() => setIsBlinking(false), 170)
    }, 4200)
    return () => window.clearInterval(interval)
  }, [])

  // Mata menutup saat mengetik password
  useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLInputElement | null
      if (target?.tagName === 'INPUT' && target.type === 'password') {
        setIsPasswordFocused(true)
      }
    }
    const handleFocusOut = (e: FocusEvent) => {
      const target = e.target as HTMLInputElement | null
      if (target?.tagName === 'INPUT' && target.type === 'password') {
        setIsPasswordFocused(false)
      }
    }

    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('focusout', handleFocusOut)
    return () => {
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('focusout', handleFocusOut)
    }
  }, [])

  const eyeClosed = isBlinking || isPasswordFocused

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

        body:has(.jkp-secret-header) {
          background: radial-gradient(circle at top, #fff1f2 0%, #f8fafc 55%, #eef2f7 100%) !important;
          min-height: 100vh;
          font-family: 'Poppins', sans-serif !important;
        }

        .login__brand {
          display: none !important;
        }

        .template-minimal__wrap:has(.jkp-secret-header) {
          background: linear-gradient(180deg, #ffffff 0%, #fff5f6 100%) !important;
          border: 1px solid #fecdd3 !important;
          border-radius: 22px !important;
          padding: 36px 32px !important;
          box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08), 0 4px 16px rgba(190, 18, 60, 0.06) !important;
          max-width: 420px !important;
          color: #0f172a !important;
          font-family: 'Poppins', sans-serif !important;
        }

        .template-minimal__wrap:has(.jkp-secret-header) * {
          font-family: 'Poppins', sans-serif !important;
        }

        .template-minimal__wrap:has(.jkp-secret-header) label,
        .template-minimal__wrap:has(.jkp-secret-header) .field-label {
          color: #334155 !important;
          font-size: 13px !important;
          font-weight: 500 !important;
        }

        .template-minimal__wrap:has(.jkp-secret-header) input {
          background: #f8fafc !important;
          border: 1px solid #cbd5e1 !important;
          border-radius: 10px !important;
          color: #0f172a !important;
          padding: 10px 14px !important;
          font-size: 13.5px !important;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
        }

        .template-minimal__wrap:has(.jkp-secret-header) input:focus {
          background: #ffffff !important;
          border-color: #be123c !important;
          box-shadow: 0 0 0 3px rgba(190, 18, 60, 0.14) !important;
          outline: none !important;
        }

        .template-minimal__wrap:has(.jkp-secret-header) button[type="submit"],
        .template-minimal__wrap:has(.jkp-secret-header) .btn--style-primary {
          background: linear-gradient(135deg, #e11d48 0%, #be123c 100%) !important;
          border: none !important;
          border-radius: 10px !important;
          color: #ffffff !important;
          font-weight: 600 !important;
          font-size: 14px !important;
          letter-spacing: 0.02em;
          padding: 12px 16px !important;
          box-shadow: 0 8px 18px rgba(190, 18, 60, 0.25) !important;
          transition: transform 0.15s ease, filter 0.15s ease;
        }

        .template-minimal__wrap:has(.jkp-secret-header) button[type="submit"]:hover {
          filter: brightness(1.06);
          transform: translateY(-1px);
        }

        .template-minimal__wrap:has(.jkp-secret-header) a {
          color: #be123c !important;
          font-size: 13px !important;
          font-weight: 500 !important;
        }
      `}</style>

      <div
        className="jkp-secret-header"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: '22px',
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '152px',
            height: '46px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px',
          }}
        >
          <svg
            ref={eyesRef}
            width="148"
            height="42"
            viewBox="0 0 148 42"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="jkp-left-eye-clip">
                <path d="M8 17C20 11 40 12 60 22C46 31 24 31 8 17Z" />
              </clipPath>
              <clipPath id="jkp-right-eye-clip">
                <path d="M140 17C128 11 108 12 88 22C102 31 124 31 140 17Z" />
              </clipPath>
            </defs>

            {/* Mata Kiri */}
            <g
              style={{
                transformOrigin: '34px 21px',
                transform: eyeClosed ? 'scaleY(0.14)' : 'scaleY(1)',
                transition: 'transform 0.15s ease',
              }}
            >
              <path
                d="M8 17C20 11 40 12 60 22C46 31 24 31 8 17Z"
                fill={eyeClosed ? '#0f172a' : '#ffffff'}
                stroke="#0f172a"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {!eyeClosed && (
                <g clipPath="url(#jkp-left-eye-clip)">
                  <g
                    style={{
                      transform: `translate(${pupil.x}px, ${pupil.y}px)`,
                      transition: 'transform 0.08s linear',
                    }}
                  >
                    <circle cx="36" cy="21" r="8" fill="#be123c" />
                    <circle cx="36" cy="21" r="4" fill="#0f172a" />
                    <circle cx="38.5" cy="18.5" r="1.5" fill="#ffffff" />
                  </g>
                </g>
              )}
            </g>

            {/* Mata Kanan */}
            <g
              style={{
                transformOrigin: '114px 21px',
                transform: eyeClosed ? 'scaleY(0.14)' : 'scaleY(1)',
                transition: 'transform 0.15s ease',
              }}
            >
              <path
                d="M140 17C128 11 108 12 88 22C102 31 124 31 140 17Z"
                fill={eyeClosed ? '#0f172a' : '#ffffff'}
                stroke="#0f172a"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {!eyeClosed && (
                <g clipPath="url(#jkp-right-eye-clip)">
                  <g
                    style={{
                      transform: `translate(${pupil.x}px, ${pupil.y}px)`,
                      transition: 'transform 0.08s linear',
                    }}
                  >
                    <circle cx="112" cy="21" r="8" fill="#be123c" />
                    <circle cx="112" cy="21" r="4" fill="#0f172a" />
                    <circle cx="114.5" cy="18.5" r="1.5" fill="#ffffff" />
                  </g>
                </g>
              )}
            </g>
          </svg>
        </div>

        <h1
          style={{
            margin: '0 0 6px',
            fontSize: '23px',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: '#0f172a',
          }}
        >
          Administrator
        </h1>

        <p
          style={{
            margin: 0,
            fontSize: '13px',
            fontWeight: 400,
            lineHeight: 1.5,
            color: '#64748b',
            maxWidth: '280px',
          }}
        >
          {isPasswordFocused
            ? 'Ssst… mata ditutup saat kamu mengetik password.'
            : 'Hanya admin yang memiliki akses ke sini.'}
        </p>
      </div>
    </>
  )
}