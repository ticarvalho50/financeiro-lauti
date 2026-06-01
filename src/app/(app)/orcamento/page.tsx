import { getDb } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getBudgetProgress, getMonthlyFlow } from "@/lib/finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatBRL, currentMonth } from "@/lib/utils";
import { setBudgetAction } from "@/lib/actions/accounts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function OrcamentoPage() {
  const month = currentMonth();
  const db = getDb();
  const expenseCats = await db
    .select()
    .from(categories)
    .where(eq(categories.type, "expense"));
  const [budgets, flow] = await Promise.all([
    getBudgetProgress(month),
    getMonthlyFlow(month),
  ]);

  const budgetMap = new Map(budgets.map((b) => [b.categoryId, b]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Orçamento</h1>
        <p className="text-muted-foreground">
          Controle gastos por categoria · {month}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Receitas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-success">
              {formatBRL(flow.income)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Despesas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-400">
              {formatBRL(flow.expense)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Saldo</CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold ${flow.balance >= 0 ? "text-primary" : "text-red-400"}`}
            >
              {formatBRL(flow.balance)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {expenseCats.map((cat) => {
          const b = budgetMap.get(cat.id);
          const spent = b?.spent ?? 0;
          const limit = b?.limit ?? 0;
          const percent = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;

          return (
            <Card key={cat.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ backgroundColor: cat.color ?? "#64748b" }}
                  />
                  {cat.name}
                </CardTitle>
                {limit > 0 && (
                  <span className="text-sm text-muted-foreground">
                    {percent.toFixed(0)}%
                  </span>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {limit > 0 && (
                  <>
                    <Progress
                      value={percent}
                      indicatorClassName={
                        percent > 90 ? "bg-red-500" : undefined
                      }
                    />
                    <p className="text-sm text-muted-foreground">
                      {formatBRL(spent)} de {formatBRL(limit)}
                    </p>
                  </>
                )}
                <form action={setBudgetAction} className="flex gap-2">
                  <input type="hidden" name="categoryId" value={cat.id} />
                  <input type="hidden" name="month" value={month} />
                  <div className="flex-1">
                    <Label className="sr-only">Limite</Label>
                    <Input
                      name="limitBrl"
                      type="number"
                      step="0.01"
                      placeholder="Limite mensal (R$)"
                      defaultValue={limit || undefined}
                    />
                  </div>
                  <Button type="submit" size="sm">
                    Definir
                  </Button>
                </form>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
