import { getDb } from "@/lib/db";
import { accounts, categories, transactions } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBRL } from "@/lib/utils";
import { createTransactionAction, deleteTransactionAction } from "@/lib/actions/transactions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";

export default async function TransacoesPage() {
  const db = getDb();
  const [accs, cats, txs] = await Promise.all([
    db.select().from(accounts),
    db.select().from(categories),
    db
      .select({
        tx: transactions,
        account: accounts,
        category: categories,
      })
      .from(transactions)
      .innerJoin(accounts, eq(transactions.accountId, accounts.id))
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .orderBy(desc(transactions.date))
      .limit(50),
  ]);

  const expenseCats = cats.filter((c) => c.type === "expense");
  const incomeCats = cats.filter((c) => c.type === "income");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transações</h1>
        <p className="text-muted-foreground">
          Registre receitas, despesas e transferências
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Nova transação</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createTransactionAction} className="space-y-4">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <select
                  name="type"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  required
                >
                  <option value="expense">Despesa</option>
                  <option value="income">Receita</option>
                  <option value="transfer">Transferência</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Conta</Label>
                <select
                  name="accountId"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  required
                >
                  {accs.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Categoria</Label>
                <select
                  name="categoryId"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="">—</option>
                  {[...expenseCats, ...incomeCats].map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.type})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Conta destino (transferência)</Label>
                <select
                  name="transferToAccountId"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="">—</option>
                  {accs.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Input name="description" required placeholder="Ex: Mercado" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Valor</Label>
                  <Input name="amount" type="number" step="0.01" required />
                </div>
                <div className="space-y-2">
                  <Label>Moeda</Label>
                  <select
                    name="currency"
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    defaultValue="BRL"
                  >
                    <option value="BRL">BRL</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Taxa → BRL (se não BRL)</Label>
                <Input
                  name="exchangeRate"
                  type="number"
                  step="0.0001"
                  defaultValue="1"
                />
              </div>
              <div className="space-y-2">
                <Label>Data</Label>
                <Input
                  name="date"
                  type="date"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                />
              </div>
              <Button type="submit" className="w-full">
                Salvar
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Últimas movimentações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {txs.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma transação.</p>
            ) : (
              txs.map(({ tx, account, category }) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="font-medium">{tx.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {tx.date} · {account.name}
                      {category ? ` · ${category.name}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        tx.type === "income" ? "default" : "secondary"
                      }
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatBRL(tx.amountBrl)}
                    </Badge>
                    <form action={deleteTransactionAction.bind(null, tx.id)}>
                      <Button type="submit" variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </form>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
