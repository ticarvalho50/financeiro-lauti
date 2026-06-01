"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatBRL } from "@/lib/utils";
import { Briefcase, Sparkles, Wallet } from "lucide-react";

type BreakdownItem = { name: string; value: number; color: string };
type RecentItem = {
  id: number;
  description: string;
  amountBrl: number;
  date: string;
  categoryName: string;
  kind: "salary" | "extra";
};

type Props = {
  salary: number;
  extra: number;
  total: number;
  salaryByCategory: BreakdownItem[];
  extraByCategory: BreakdownItem[];
  recent: RecentItem[];
};

export function IncomePanel({
  salary,
  extra,
  total,
  salaryByCategory,
  extraByCategory,
  recent,
}: Props) {
  const salaryPercent = total > 0 ? (salary / total) * 100 : 0;

  return (
    <Card className="overflow-hidden border-primary/20">
      <CardHeader className="border-b border-border/60 bg-primary/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              Receitas do mês
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Salários e rendas extras consolidados em BRL
            </p>
          </div>
          <p className="text-2xl font-bold text-primary">{formatBRL(total)}</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-xl border border-border bg-muted/30 p-4"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Briefcase className="h-4 w-4 text-primary" />
              Salários
            </div>
            <p className="mt-2 text-2xl font-bold">{formatBRL(salary)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {salaryPercent.toFixed(0)}% das receitas
            </p>
            <CategoryList items={salaryByCategory} empty="Nenhum salário lançado" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-xl border border-border bg-muted/30 p-4"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Sparkles className="h-4 w-4 text-invest" />
              Rendas extras
            </div>
            <p className="mt-2 text-2xl font-bold text-invest">{formatBRL(extra)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Freelance, bônus, aluguéis, vendas…
            </p>
            <CategoryList items={extraByCategory} empty="Nenhuma renda extra" />
          </motion.div>
        </div>

        {total > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Salários</span>
              <span>Extras</span>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="bg-primary transition-all"
                style={{ width: `${salaryPercent}%` }}
              />
              <div
                className="bg-invest transition-all"
                style={{ width: `${100 - salaryPercent}%` }}
              />
            </div>
          </div>
        )}

        {recent.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Últimos lançamentos</p>
            <div className="space-y-2">
              {recent.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-medium">{item.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.date} · {item.categoryName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={item.kind === "salary" ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {item.kind === "salary" ? "Salário" : "Extra"}
                    </Badge>
                    <span className="font-semibold text-success">
                      +{formatBRL(item.amountBrl)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CategoryList({
  items,
  empty,
}: {
  items: BreakdownItem[];
  empty: string;
}) {
  if (items.length === 0) {
    return <p className="mt-3 text-xs text-muted-foreground">{empty}</p>;
  }
  return (
    <ul className="mt-3 space-y-1.5">
      {items.map((item) => (
        <li key={item.name} className="flex justify-between text-xs">
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.name}
          </span>
          <span className="font-medium">{formatBRL(item.value)}</span>
        </li>
      ))}
    </ul>
  );
}
