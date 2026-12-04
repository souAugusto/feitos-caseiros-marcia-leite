import { AdminShell } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";

export default function NovoProdutoPage() {
  return (
    <AdminShell title="Novo produto">
      <ProductForm />
    </AdminShell>
  );
}
