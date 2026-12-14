import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container text-center py-5 my-5" style={{ maxWidth: "36rem" }}>
      <p className="display-3" aria-hidden="true">🍰</p>
      <h1 className="h2">Ops! Essa fatia acabou.</h1>
      <p className="text-suave">A página que você procurou não existe ou o produto saiu do cardápio.</p>
      <Link href="/cardapio" className="btn btn-rosa mt-3">Ver o cardápio</Link>
    </div>
  );
}
