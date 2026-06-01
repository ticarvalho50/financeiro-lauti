"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Upload } from "lucide-react";

type Account = { id: number; name: string };

export function ImportForm({ accounts }: { accounts: Account[] }) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch("/api/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro");
      toast.success(`${data.imported} transações importadas!`);
      form.reset();
      window.location.reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro na importação");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload CSV
          </CardTitle>
          <CardDescription>
            Suporta separador vírgula ou ponto-e-vírgula. Valores negativos =
            despesa.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Conta destino</Label>
              <select
                name="accountId"
                required
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Tipo padrão (valores positivos)</Label>
              <select
                name="type"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="expense">Despesa</option>
                <option value="income">Receita</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Arquivo CSV</Label>
              <input
                type="file"
                name="file"
                accept=".csv,.txt"
                required
                className="flex w-full text-sm"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Importando..." : "Importar"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Formato esperado</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs">
            {`data,descricao,valor
2026-06-01,Supermercado,-150.00
2026-06-02,Salário,5000.00`}
          </pre>
        </CardContent>
      </Card>
    </>
  );
}
