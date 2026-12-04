import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl" aria-hidden="true">🍰</p>
      <h1 className="mt-4 text-3xl font-black">Ops! Essa fatia acabou.</h1>
      <p className="mt-3 text-chocolate-claro">A página que você procurou não existe ou o produto saiu do cardápio.</p>
      <Link href="/cardapio" className="btn-rosa mt-8">
        Ver o cardápio
      </Link>
    </div>
  );
}
