'use client'

import { useEffect, useState } from 'react'

export type OrderRow = {
  id: string | number
  code: string
  event: string
  eventDate: string
  status: string
  fee: number | null
  createdAt: string
}

export type DashboardSummary = {
  total: number
  statuses: { value: string; label: string; count: number }[]
  events: { label: string; count: number }[]
}

const statusMeta: Record<string, { label: string; dot: string; bg: string; text: string }> = {
  received: { label: 'Pesanan diterima', dot: '#64748b', bg: '#f1f5f9', text: '#334155' },
  verified: { label: 'Data diverifikasi', dot: '#2563eb', bg: '#eff6ff', text: '#1d4ed8' },
  missed: { label: 'Tiket missed', dot: '#dc2626', bg: '#fef2f2', text: '#b91c1c' },
  secured: { label: 'Tiket didapat', dot: '#16a34a', bg: '#f0fdf4', text: '#15803d' },
  payment: { label: 'Menunggu pembayaran', dot: '#d97706', bg: '#fffbeb', text: '#b45309' },
  done: { label: 'Selesai', dot: '#be123c', bg: '#fff1f2', text: '#be123c' },
}

const formatCurrency = (amount: number | null) =>
  amount === null ? 'Perlu konfirmasi' : `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`

const formatTime = (value: string) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' }).format(
    new Date(value),
  )

export function OrdersDashboardClient({
  initialRows,
  initialSummary,
}: {
  initialRows: OrderRow[]
  initialSummary: DashboardSummary
}) {
  const [rows, setRows] = useState(initialRows)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [event, setEvent] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({
        depth: '0',
        limit: '40',
        sort: '-createdAt',
      })
      for (const field of ['id', 'code', 'event', 'eventDate', 'status', 'fee', 'createdAt']) {
        params.set(`select[${field}]`, 'true')
      }
      if (query.trim()) params.set('where[code][like]', query.trim())
      if (status) params.set('where[status][equals]', status)
      if (event) params.set('where[event][equals]', event)

      setLoading(true)
      setError('')
      fetch(`/api/pesanan?${params}`, { cache: 'no-store', signal: controller.signal })
        .then(async (response) => {
          const result: unknown = await response.json()
          if (
            !response.ok ||
            !result ||
            typeof result !== 'object' ||
            !('docs' in result) ||
            !Array.isArray(result.docs)
          ) {
            throw new Error('Daftar pesanan tidak dapat dimuat.')
          }
          setRows(result.docs as OrderRow[])
        })
        .catch((failure: unknown) => {
          if (!controller.signal.aborted) {
            setError(
              failure instanceof Error ? failure.message : 'Daftar pesanan tidak dapat dimuat.',
            )
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false)
        })
    }, 250)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [event, query, status])

  const summaryItems = [
    { key: 'total', label: 'Total pesanan', count: initialSummary.total, dot: '#0f172a' },
    ...initialSummary.statuses.map((item) => ({
      key: item.value,
      label: item.label,
      count: item.count,
      dot: statusMeta[item.value]?.dot ?? '#64748b',
    })),
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

        .jkp-dash,
        .jkp-dash * {
          font-family: 'Poppins', sans-serif !important;
          box-sizing: border-box;
        }

        .jkp-dash-input:focus {
          outline: none;
          border-color: #0f172a !important;
        }

        .jkp-dash-btn:hover {
          background-color: #9f1239 !important;
        }

        .jkp-dash-row:hover {
          background-color: #f8fafc;
        }
      `}</style>

      <main
        className="jkp-dash"
        style={{
          display: 'grid',
          gap: '24px',
          padding: '28px 32px 48px',
          color: '#0f172a',
          maxWidth: '1240px',
        }}
      >
        {/* Header */}
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            paddingBottom: '20px',
            borderBottom: '1px solid #e5e7eb',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <h1
              style={{
                margin: 0,
                fontSize: '22px',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                color: '#0f172a',
                lineHeight: 1.3,
              }}
            >
              Dashboard Admin
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: '13px',
                fontWeight: 400,
                color: '#64748b',
                lineHeight: 1.5,
              }}
            >
              JOKImPUL by Nindi — ringkasan dan pengelolaan pesanan jasa.
            </p>
          </div>
          <a
            href="/admin/collections/pesanan"
            className="jkp-dash-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              borderRadius: '8px',
              backgroundColor: '#be123c',
              padding: '9px 16px',
              fontSize: '13px',
              fontWeight: 500,
              color: '#ffffff',
              textDecoration: 'none',
              transition: 'background-color 0.15s ease',
            }}
          >
            Buka koleksi pesanan
          </a>
        </header>

        {/* Ringkasan Status */}
        <section aria-label="Ringkasan pesanan" style={{ display: 'grid', gap: '10px' }}>
          <h2 style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: '#334155' }}>
            Status pesanan
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
              gap: '10px',
            }}
          >
            {summaryItems.map((item) => (
              <article
                key={item.key}
                style={{
                  borderRadius: '10px',
                  border: '1px solid #e5e7eb',
                  backgroundColor: item.key === 'total' ? '#f8fafc' : '#ffffff',
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <span
                    style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '999px',
                      backgroundColor: item.dot,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.35 }}>
                    {item.label}
                  </span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: '24px',
                    fontWeight: 600,
                    color: '#0f172a',
                    lineHeight: 1,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {item.count}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Ringkasan Event */}
        <section aria-label="Pesanan berdasarkan jenis event" style={{ display: 'grid', gap: '10px' }}>
          <h2 style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: '#334155' }}>
            Jenis event
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              borderRadius: '10px',
              border: '1px solid #e5e7eb',
              backgroundColor: '#ffffff',
              overflow: 'hidden',
            }}
          >
            {initialSummary.events.map((item, idx) => (
              <div
                key={item.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '13px 16px',
                  borderRight:
                    idx < initialSummary.events.length - 1 ? '1px solid #f1f5f9' : 'none',
                }}
              >
                <span style={{ fontSize: '13px', color: '#475569', fontWeight: 400 }}>
                  {item.label}
                </span>
                <strong
                  style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#0f172a',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {item.count}
                </strong>
              </div>
            ))}
          </div>
        </section>

        {/* Filter + Tabel Pesanan */}
        <section
          style={{
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            backgroundColor: '#ffffff',
            overflow: 'hidden',
          }}
        >
          {/* Baris Judul & Filter */}
          <div
            style={{
              display: 'grid',
              gap: '14px',
              padding: '18px 20px',
              borderBottom: '1px solid #e5e7eb',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>
                  Pesanan terbaru
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                  Cari berdasarkan kode atau filter status dan jenis event.
                </p>
              </div>
              {loading && (
                <span role="status" style={{ fontSize: '12px', color: '#64748b' }}>
                  Memuat...
                </span>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '10px',
              }}
            >
              <label style={{ display: 'grid', gap: '5px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>
                Cari kode pesanan
                <input
                  className="jkp-dash-input"
                  style={{
                    height: '38px',
                    borderRadius: '7px',
                    border: '1px solid #d1d5db',
                    padding: '0 12px',
                    fontSize: '13px',
                    color: '#0f172a',
                    backgroundColor: '#ffffff',
                  }}
                  type="search"
                  value={query}
                  onChange={(input) => setQuery(input.target.value)}
                  placeholder="JP-..."
                />
              </label>
              <label style={{ display: 'grid', gap: '5px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>
                Status
                <select
                  className="jkp-dash-input"
                  style={{
                    height: '38px',
                    borderRadius: '7px',
                    border: '1px solid #d1d5db',
                    backgroundColor: '#ffffff',
                    padding: '0 10px',
                    fontSize: '13px',
                    color: '#0f172a',
                  }}
                  value={status}
                  onChange={(input) => setStatus(input.target.value)}
                >
                  <option value="">Semua status</option>
                  {initialSummary.statuses.map((item) => (
                    <option value={item.value} key={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'grid', gap: '5px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>
                Jenis event
                <select
                  className="jkp-dash-input"
                  style={{
                    height: '38px',
                    borderRadius: '7px',
                    border: '1px solid #d1d5db',
                    backgroundColor: '#ffffff',
                    padding: '0 10px',
                    fontSize: '13px',
                    color: '#0f172a',
                  }}
                  value={event}
                  onChange={(input) => setEvent(input.target.value)}
                >
                  <option value="">Semua event</option>
                  {initialSummary.events.map((item) => (
                    <option value={item.label} key={item.label}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              style={{
                margin: '14px 20px 0',
                borderRadius: '8px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                padding: '10px 14px',
                fontSize: '12.5px',
                color: '#b91c1c',
              }}
            >
              {error}
            </p>
          )}

          {/* Tabel */}
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                minWidth: '760px',
                borderCollapse: 'collapse',
                textAlign: 'left',
                fontSize: '13px',
              }}
            >
              <thead style={{ backgroundColor: '#f8fafc', color: '#64748b' }}>
                <tr>
                  {['Kode', 'Event', 'Tanggal event', 'Status', 'Jasa', 'Dibuat'].map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: '11px 20px',
                        fontSize: '12px',
                        fontWeight: 500,
                        borderBottom: '1px solid #e5e7eb',
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const meta = statusMeta[row.status] ?? {
                    label: row.status,
                    dot: '#64748b',
                    bg: '#f1f5f9',
                    text: '#334155',
                  }
                  return (
                    <tr
                      key={row.id}
                      className="jkp-dash-row"
                      style={{ borderBottom: '1px solid #f1f5f9' }}
                    >
                      <td style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>
                        <a
                          style={{
                            fontWeight: 500,
                            color: '#be123c',
                            textDecoration: 'none',
                            fontSize: '12.5px',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                          href={`/admin/collections/pesanan/${row.id}`}
                        >
                          {row.code}
                        </a>
                      </td>
                      <td style={{ padding: '12px 20px', whiteSpace: 'nowrap', color: '#0f172a' }}>
                        {row.event}
                      </td>
                      <td style={{ padding: '12px 20px', whiteSpace: 'nowrap', color: '#64748b' }}>
                        {row.eventDate}
                      </td>
                      <td style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            borderRadius: '999px',
                            backgroundColor: meta.bg,
                            color: meta.text,
                            padding: '3px 10px',
                            fontSize: '11.5px',
                            fontWeight: 500,
                          }}
                        >
                          <span
                            style={{
                              width: '5.5px',
                              height: '5.5px',
                              borderRadius: '999px',
                              backgroundColor: meta.dot,
                            }}
                          />
                          {meta.label}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: '12px 20px',
                          whiteSpace: 'nowrap',
                          fontWeight: 500,
                          color: '#0f172a',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {formatCurrency(row.fee)}
                      </td>
                      <td style={{ padding: '12px 20px', whiteSpace: 'nowrap', color: '#64748b' }}>
                        {formatTime(row.createdAt)}
                      </td>
                    </tr>
                  )
                })}
                {!rows.length && !error && (
                  <tr>
                    <td
                      style={{ padding: '32px 20px', textAlign: 'center', color: '#64748b' }}
                      colSpan={6}
                    >
                      Belum ada pesanan yang cocok.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  )
}