"use client";
import React, { useState } from "react";
import { useDocumentInfo } from "@payloadcms/ui";

const formatFee = (fee: unknown) => {
  const num = Number(fee);
  if (!num || Number.isNaN(num)) return "Perlu konfirmasi";
  return `Rp ${new Intl.NumberFormat("id-ID").format(num)}`;
};

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  const parsed = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(parsed);
};

export const PrintOrderButton: React.FC = () => {
  const { id } = useDocumentInfo();
  const [busy, setBusy] = useState(false);

  if (!id) return null;

  const handlePrint = async () => {
    setBusy(true);
    try {
      // Ambil data lengkap langsung dari database via REST API Payload
      const res = await fetch(`/api/pesanan/${id}?depth=0`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Gagal memuat data pesanan.");
      const order = await res.json();

      const code = order.code ?? "-";
      const status = order.status ?? "-";
      const event = order.event ?? "-";
      const eventDate = formatDate(order.eventDate);
      const ticket = order.ticket ?? "";
      const quantity = order.quantity ?? "";
      const backupDate = formatDate(order.backupDate);
      const backupTicket = order.backupTicket ?? "";
      const notes = order.notes || "-";
      const fee = formatFee(order.fee);

      const selections = Array.isArray(order.selections) ? order.selections : [];
      const backupSelections = Array.isArray(order.backupSelections)
        ? order.backupSelections
        : [];
      const c = order.customer ?? {};

      // Coba ambil password asli yang sudah didekripsi (jika ada)
      let plainPassword = "";
      if (c.accountPassword) {
        try {
          const pwRes = await fetch("/admin-api/reveal-account-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
            cache: "no-store",
          });
          if (pwRes.ok) {
            const pwData = await pwRes.json();
            if (typeof pwData?.password === "string") {
              plainPassword = pwData.password;
            }
          }
        } catch {
          plainPassword = "(Gagal didekripsi)";
        }
      }

      const customerRows: Array<[string, string]> = (
        [
          ["Nama", String(c.name || "-")],
          ["Nomor WhatsApp", String(c.phone || "-")],
          ["Email / Email Loket", String(c.email || "-")],
          ["Username X", String(c.xUsername || "-")],
          ["Jenis Akun", String(c.accountType || "")],
          ["Email Akun JKT48", String(c.accountEmail || "")],
          ["Password Akun JKT48", plainPassword || ""],
          ["Email OFC", String(c.ofcEmail || "")],
          ["Ukuran Baju", String(c.shirtSize || "")],
          ["NIK sesuai KTP", String(c.nik || "")],
          ["Tanggal Lahir", String(c.birthDate || "")],
          ["Jenis Kelamin", String(c.gender || "")],
          ["Opsi Pembayaran Konser", String(c.paymentOption || "")],
        ] as Array<[string, string]>
      ).filter(([, v]) => v !== "");

      const renderTableRows = (rows: any[]) =>
        rows
          .map(
            (r, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${r.date ? formatDate(r.date) : eventDate}</td>
              <td><strong>${r.member || "-"}</strong></td>
              <td>${r.session || "-"}</td>
              <td style="text-align:center;">${r.quantity ?? 1}</td>
            </tr>`
          )
          .join("");

      const printWindow = window.open("", "_blank", "width=850,height=900");
      if (!printWindow) {
        alert("Popup diblokir browser. Izinkan popup untuk situs ini lalu coba lagi.");
        return;
      }

      printWindow.document.open();
      printWindow.document.write(`
        <!doctype html>
        <html lang="id">
          <head>
            <meta charset="utf-8" />
            <title>Detail Pesanan ${code}</title>
            <style>
              * { box-sizing: border-box; }
              body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; padding: 28px; margin: 0; line-height: 1.45; }
              h1 { font-size: 20px; margin: 0 0 4px; }
              .meta { color: #475569; font-size: 12px; margin-bottom: 18px; }
              .section { border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px 16px; margin-bottom: 14px; break-inside: avoid; }
              .section h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: #1e293b; margin: 0 0 10px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; }
              table { width: 100%; border-collapse: collapse; font-size: 13px; }
              .kv td { padding: 4px 2px; vertical-align: top; }
              .kv td.label { width: 34%; color: #475569; font-weight: 600; }
              .list th, .list td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
              .list th { background: #f1f5f9; font-size: 12px; }
              @media print {
                body { padding: 12px; }
                .no-print { display: none; }
              }
            </style>
          </head>
          <body>
            <h1>Ringkasan Detail Pesanan — JOKImPUL</h1>
            <div class="meta">
              Kode: <strong>${code}</strong> &nbsp;|&nbsp;
              Status: <strong>${status}</strong> &nbsp;|&nbsp;
              Dicetak: ${new Date().toLocaleString("id-ID")}
            </div>

            <div class="section">
              <h2>Informasi Event</h2>
              <table class="kv">
                <tr><td class="label">Event</td><td><strong>${event}</strong></td></tr>
                <tr><td class="label">Tanggal Utama</td><td>${eventDate}</td></tr>
                ${ticket ? `<tr><td class="label">Kategori Tiket Konser</td><td>${ticket} (${quantity || 1} tiket)</td></tr>` : ""}
                <tr><td class="label">Total Jasa Joki</td><td><strong>${fee}</strong></td></tr>
                <tr><td class="label">Catatan Customer</td><td>${notes}</td></tr>
              </table>
            </div>

            ${
              selections.length
                ? `<div class="section">
                    <h2>Daftar Pesanan Utama</h2>
                    <table class="list">
                      <thead>
                        <tr>
                          <th style="width:36px;">No</th>
                          <th>Tanggal</th>
                          <th>Nama Member</th>
                          <th>Sesi</th>
                          <th style="width:64px;text-align:center;">Qty</th>
                        </tr>
                      </thead>
                      <tbody>${renderTableRows(selections)}</tbody>
                    </table>
                  </div>`
                : ""
            }

            ${
              backupSelections.length || backupTicket
                ? `<div class="section">
                    <h2>Daftar Cadangan</h2>
                    ${backupTicket ? `<p style="font-size:13px;margin:0 0 8px;">Kategori Cadangan: <strong>${backupTicket}</strong> (Tanggal: ${backupDate})</p>` : ""}
                    ${
                      backupSelections.length
                        ? `<table class="list">
                            <thead>
                              <tr>
                                <th style="width:36px;">No</th>
                                <th>Tanggal</th>
                                <th>Nama Member</th>
                                <th>Sesi</th>
                                <th style="width:64px;text-align:center;">Qty</th>
                              </tr>
                            </thead>
                            <tbody>${renderTableRows(backupSelections)}</tbody>
                          </table>`
                        : ""
                    }
                  </div>`
                : ""
            }

            <div class="section">
              <h2>Data Diri Customer</h2>
              <table class="kv">
                ${customerRows.map(([k, v]) => `<tr><td class="label">${k}</td><td>${v}</td></tr>`).join("")}
              </table>
            </div>

            <script>
              setTimeout(function () { window.print(); }, 300);
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } catch (err) {
      console.error(err);
      alert("Gagal memuat detail pesanan untuk dicetak.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginBottom: "16px" }}>
      <button
        type="button"
        disabled={busy}
        onClick={handlePrint}
        style={{
          width: "100%",
          padding: "10px 14px",
          borderRadius: "6px",
          border: "none",
          backgroundColor: "#0f172a",
          color: "#ffffff",
          fontWeight: 600,
          cursor: busy ? "not-allowed" : "pointer",
        }}
      >
        {busy ? "Menyiapkan PDF..." : "🖨️ Cetak / Simpan PDF Detail Pesanan"}
      </button>
    </div>
  );
};