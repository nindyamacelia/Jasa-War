'use client'

import { useState } from 'react'
import { useDocumentInfo, useField } from '@payloadcms/ui'

export function RevealAccountPassword({ path }: { path: string }) {
  const { value } = useField<string>({ path })
  const { id } = useDocumentInfo()
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const toggle = async () => {
    if (visible) {
      setVisible(false)
      setPassword('')
      return
    }
    if (!id || !value || busy) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/admin-api/reveal-account-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
        cache: 'no-store',
      })
      const result: unknown = await response.json()
      if (
        !response.ok ||
        !result ||
        typeof result !== 'object' ||
        !('password' in result) ||
        typeof result.password !== 'string'
      ) {
        throw new Error('Password tidak dapat ditampilkan.')
      }
      setPassword(result.password)
      setVisible(true)
    } catch {
      setError('Password tidak dapat ditampilkan. Coba muat ulang halaman.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: '8px', margin: '8px 0 16px' }}>
      <label style={{ fontSize: '13px', fontWeight: 600 }}>
        Password Akun JKT48
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          disabled={!id || !value || busy}
          onClick={toggle}
          style={{
            width: 'fit-content',
            padding: '8px 14px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: !id || !value ? '#94a3b8' : '#be123c',
            color: '#ffffff',
            fontSize: '13px',
            fontWeight: 600,
            cursor: !id || !value || busy ? 'not-allowed' : 'pointer',
          }}
        >
          {busy ? 'Memuat...' : visible ? 'Sembunyikan password' : 'Tampilkan password'}
        </button>
        {!value && (
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            (Tidak ada password yang tersimpan pada pesanan ini)
          </span>
        )}
      </div>
      {visible && (
        <code
          style={{
            display: 'inline-block',
            width: 'fit-content',
            wordBreak: 'break-all',
            borderRadius: '6px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #cbd5e1',
            padding: '6px 12px',
            color: '#0f172a',
            fontSize: '14px',
          }}
        >
          {password}
        </code>
      )}
      {error && (
        <p role="alert" style={{ margin: 0, fontSize: '13px', color: '#be123c' }}>
          {error}
        </p>
      )}
    </div>
  )
}