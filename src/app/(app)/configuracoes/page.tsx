import { getDb } from "@/lib/db";
import { accounts, categories, brokers, exchangeRates } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  createAccountAction,
  createCategoryAction,
  createBrokerAction,
  setExchangeRateAction,
} from "@/lib/actions/accounts";
import { changePasswordAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatBRL } from "@/lib/utils";

export default async function ConfiguracoesPage() {
  const db = getDb();
  const [accs, cats, brokerList, rates] = await Promise.all([
    db.select().from(accounts),
    db.select().from(categories),
    db.select().from(brokers),
    db.select().from(exchangeRates).orderBy(desc(exchangeRates.date)).limit(10),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground">
          Contas, categorias, câmbio e segurança
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Nova conta</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createAccountAction} className="space-y-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input name="name" required placeholder="Nubank" />
              </div>
              <div className="space-y-2">
                <Label>Tipo</Label>
                <select
                  name="type"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="checking">Corrente</option>
                  <option value="savings">Poupança</option>
                  <option value="credit">Cartão</option>
                  <option value="investment_cash">Caixa invest.</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Moeda</Label>
                  <select
                    name="currency"
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="BRL">BRL</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Saldo inicial</Label>
                  <Input name="initialBalance" type="number" step="0.01" defaultValue="0" />
                </div>
              </div>
              <Button type="submit">Adicionar conta</Button>
            </form>
            <ul className="mt-4 space-y-2 text-sm">
              {accs.map((a) => (
                <li key={a.id} className="text-muted-foreground">
                  {a.name} · {a.currency}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Nova categoria</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createCategoryAction} className="space-y-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input name="name" required />
              </div>
              <div className="space-y-2">
                <Label>Tipo</Label>
                <select
                  name="type"
                  id="category-type"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="expense">Despesa</option>
                  <option value="income">Receita</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Classificação (receitas)</Label>
                <select
                  name="incomeKind"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="">— despesa —</option>
                  <option value="salary">Salário</option>
                  <option value="extra">Renda extra</option>
                </select>
              </div>
              <Button type="submit">Adicionar</Button>
            </form>
            <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
              {cats.map((c) => (
                <li key={c.id}>
                  {c.name} ({c.type}
                  {c.incomeKind === "salary"
                    ? " · salário"
                    : c.incomeKind === "extra"
                      ? " · extra"
                      : ""}
                  )
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Corretora</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createBrokerAction} className="flex gap-2">
              <Input name="name" placeholder="XP, BTG..." required className="flex-1" />
              <Button type="submit">Add</Button>
            </form>
            <ul className="mt-4 text-sm text-muted-foreground">
              {brokerList.map((b) => (
                <li key={b.id}>{b.name}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Taxa de câmbio → BRL</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={setExchangeRateAction} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Moeda</Label>
                  <select
                    name="fromCurrency"
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Taxa (1 unidade = X BRL)</Label>
                  <Input name="rate" type="number" step="0.0001" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Data</Label>
                <Input
                  name="date"
                  type="date"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                />
              </div>
              <Button type="submit">Salvar taxa</Button>
            </form>
            <ul className="mt-4 space-y-1 text-sm">
              {rates.map((r) => (
                <li key={r.id} className="text-muted-foreground">
                  {r.fromCurrency}: 1 = {formatBRL(r.rate)} ({r.date})
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Alterar senha</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={changePasswordAction} className="flex max-w-md flex-col gap-4 sm:flex-row">
              <Input name="current" type="password" placeholder="Senha atual" required />
              <Input name="next" type="password" placeholder="Nova senha" required />
              <Button type="submit">Atualizar</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
