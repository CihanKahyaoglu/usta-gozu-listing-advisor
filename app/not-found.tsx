import Link from "next/link";

export default function Bulunamadi() {
  return (
    <div className="py-12 text-center">
      <h1 className="text-3xl">Böyle bir sayfa yok</h1>
      <Link href="/" className="dugme-ana mt-6">Aramaya dön</Link>
    </div>
  );
}
