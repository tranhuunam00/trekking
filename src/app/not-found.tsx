import Link from "next/link";
export default function NotFound() {
  return (
    <section className="wrap py-28">
      <h1 className="display text-4xl sm:text-5xl">Lạc đường rồi</h1>
      <p className="mt-4 text-lg text-muted">Trang này không tồn tại hoặc đã được chuyển đi.</p>
      <Link href="/#tours" className="btn btn-sun mt-8">Về danh sách tour</Link>
    </section>
  );
}
