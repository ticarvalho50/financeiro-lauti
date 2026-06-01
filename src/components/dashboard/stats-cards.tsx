"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBRL } from "@/lib/utils";
import { TrendingUp, TrendingDown, Landmark, PieChart } from "lucide-react";

type Props = {
  patrimony: number;
  income: number;
  expense: number;
  portfolioValue: number;
  portfolioProfit: number;
};

export function StatsCards({
  patrimony,
  income,
  expense,
  portfolioValue,
  portfolioProfit,
}: Props) {
  const cards = [
    {
      title: "Patrimônio total",
      value: formatBRL(patrimony),
      sub: "Contas + investimentos (BRL)",
      icon: Landmark,
      color: "text-primary",
    },
    {
      title: "Receitas do mês",
      value: formatBRL(income),
      sub: "Entradas consolidadas",
      icon: TrendingUp,
      color: "text-success",
    },
    {
      title: "Despesas do mês",
      value: formatBRL(expense),
      sub: "Saídas consolidadas",
      icon: TrendingDown,
      color: "text-red-400",
    },
    {
      title: "Carteira invest.",
      value: formatBRL(portfolioValue),
      sub: `${portfolioProfit >= 0 ? "+" : ""}${formatBRL(portfolioProfit)} vs custo`,
      icon: PieChart,
      color: "text-invest",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
        >
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight">{card.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{card.sub}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
