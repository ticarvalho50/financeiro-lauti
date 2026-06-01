import { getPortfolioSummary } from "@/lib/finance";
import { getDb } from "@/lib/db";
import { brokers } from "@/lib/db/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBRL, formatPercent } from "@/lib/utils";
import { createAssetAction, updatePositionPriceAction } from "@/lib/actions/accounts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

const TYPE_LABELS: Record<string, string> = {
  cdb: "CDB",
  treasury: "Tesouro",
  stock: "Ação",
  fii: "FII",
  fund: "Fundo",
};

export default async function InvestimentosPage() {
  const portfolio = await getPortfolioSummary();
  const db = getDb();
  const brokerList = await db.select().from(brokers);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Investimentos</h1>
        <p className="text-muted-foreground">
          Carteira consolidada em BRL
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Valor atual</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-invest">
              {formatBRL(portfolio.totalValue)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Custo total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatBRL(portfolio.totalCost)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Resultado</CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold ${portfolio.profit >= 0 ? "text-success" : "text-red-400"}`}
            >
              {formatBRL(portfolio.profit)} ({formatPercent(portfolio.profitPercent)})
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Nova posição</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createAssetAction} className="space-y-4">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <select
                  name="type"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  required
                >
                  <option value="stock">Ação</option>
                  <option value="fii">FII</option>
                  <option value="cdb">CDB</option>
                  <option value="treasury">Tesouro</option>
                  <option value="fund">Fundo</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Corretora</Label>
                <select
                  name="brokerId"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="">—</option>
                  {brokerList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input name="name" required placeholder="Ex: PETR4" />
              </div>
              <div className="space-y-2">
                <Label>Ticker / símbolo</Label>
                <Input name="symbol" placeholder="PETR4" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Quantidade</Label>
                  <Input name="quantity" type="number" step="0.0001" required />
                </div>
                <div className="space-y-2">
                  <Label>Preço médio</Label>
                  <Input name="avgCost" type="number" step="0.01" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Preço atual (opcional)</Label>
                <Input name="currentPrice" type="number" step="0.01" />
              </div>
              <Button type="submit" className="w-full">
                Adicionar
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Posições</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {portfolio.positions.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma posição.</p>
            ) : (
              portfolio.positions.map(({ position, asset }) => {
                const cost = position.quantity * position.avgCost;
                const price = position.currentPrice ?? position.avgCost;
                const value = position.quantity * price;
                const pnl = value - cost;
                return (
                  <div
                    key={position.id}
                    className="rounded-lg border border-border p-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold">
                          {asset.symbol ?? asset.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {asset.name} · {TYPE_LABELS[asset.type]}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {position.quantity} un. · PM {formatBRL(position.avgCost)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatBRL(value)}</p>
                        <Badge variant={pnl >= 0 ? "default" : "secondary"}>
                          {pnl >= 0 ? "+" : ""}
                          {formatBRL(pnl)}
                        </Badge>
                      </div>
                    </div>
                    <form
                      action={updatePositionPriceAction}
                      className="mt-3 flex gap-2"
                    >
                      <input type="hidden" name="id" value={position.id} />
                      <Input
                        name="currentPrice"
                        type="number"
                        step="0.01"
                        placeholder="Atualizar cotação"
                        defaultValue={position.currentPrice ?? undefined}
                        className="h-8 text-sm"
                      />
                      <Button type="submit" size="sm" variant="secondary">
                        Atualizar
                      </Button>
                    </form>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
