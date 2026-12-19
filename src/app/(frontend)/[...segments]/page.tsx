export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ["buat-pesanan"], ["buat-pesanan", "data-diri"], ["buat-pesanan", "konfirmasi"],
    ["buat-pesanan", "selesai"], ["cek-pesanan"], ["pricelist"], ["syarat-ketentuan"],
  ].map((segments) => ({ segments }));
}

export default function BookingPage() {
  return null;
}
