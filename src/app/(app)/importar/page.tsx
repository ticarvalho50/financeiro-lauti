import { getDb } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { ImportForm } from "./import-form";

export default async function ImportarPage() {
  const db = getDb();
  const accs = await db.select({ id: accounts.id, name: accounts.name }).from(accounts);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Importar</h1>
        <p className="text-muted-foreground">
          CSV do banco ou corretora (colunas: data, descricao, valor)
        </p>
      </div>
      {accs.length === 0 ? (
        <p className="text-muted-foreground">
          Crie uma conta em Configurações antes de importar.
        </p>
      ) : (
        <ImportForm accounts={accs} />
      )}
    </div>
  );
}
