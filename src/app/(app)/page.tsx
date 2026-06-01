import {
  getTotalPatrimony,
  getMonthlyFlow,
  getExpensesByCategory,
  getPortfolioSummary,
  getAccountBalances,
  getBudgetProgress,
  getMonthlyIncomeBreakdown,
} from "@/lib/finance";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { IncomePanel } from "@/components/dashboard/income-panel";
import { ExpenseChart, AllocationChart } from "@/components/dashboard/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatBRL, currentMonth } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const month = currentMonth();
  const [patrimony, flow, expenses, portfolio, accounts, budgets, income] =
    await Promise.all([
      getTotalPatrimony(),
      getMonthlyFlow(month),
      getExpensesByCategory(month),
      getPortfolioSummary(),
      getAccountBalances(),
      getBudgetProgress(month),
      getMonthlyIncomeBreakdown(month),
    ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Visão consolidada da família · {month}
        </p>
      </div>

      <StatsCards
        patrimony={patrimony}
        income={flow.income}
        expense={flow.expense}
        portfolioValue={portfolio.totalValue}
        portfolioProfit={portfolio.profit}
      />

      <IncomePanel
        salary={income.salary}
        extra={income.extra}
        total={income.total}
        salaryByCategory={income.salaryByCategory}
        extraByCategory={income.extraByCategory}
        recent={income.recent}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <ExpenseChart data={expenses} />
        <AllocationChart data={portfolio.byType} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="flex items-center justify-between rounded-lg border border-border p-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: acc.color ?? "#22c55e" }}
                  />
                  <div>
                    <p className="font-medium">{acc.name}</p>
                    <p className="text-xs text-muted-foreground">{acc.currency}</p>
                  </div>
                </div>
                <p className="font-semibold">{formatBRL(acc.balance)}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Orçamento do mês</CardTitle>
            <Badge variant="secondary">
              Saldo: {formatBRL(flow.balance)}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {budgets.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Defina limites em Orçamento.
              </p>
            ) : (
              budgets.map((b) => (
                <div key={b.categoryId} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{b.categoryName}</span>
                    <span className="text-muted-foreground">
                      {formatBRL(b.spent)} / {formatBRL(b.limit)}
                    </span>
                  </div>
                  <Progress
                    value={b.percent}
                    indicatorClassName={
                      b.percent > 90 ? "bg-red-500" : undefined
                    }
                  />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
