import { getGoals } from "@/lib/finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatBRL } from "@/lib/utils";
import { createGoalAction, updateGoalProgressAction } from "@/lib/actions/accounts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function MetasPage() {
  const goalsList = await getGoals();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Metas</h1>
        <p className="text-muted-foreground">
          Objetivos de economia da família
        </p>
      </div>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Nova meta</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createGoalAction} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input name="name" required placeholder="Ex: Reserva emergência" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Valor alvo (R$)</Label>
                <Input name="targetBrl" type="number" step="0.01" required />
              </div>
              <div className="space-y-2">
                <Label>Já guardado (R$)</Label>
                <Input name="currentBrl" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Prazo (opcional)</Label>
              <Input name="deadline" type="date" />
            </div>
            <Button type="submit">Criar meta</Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {goalsList.map((goal) => {
          const percent = Math.min(
            (goal.currentBrl / goal.targetBrl) * 100,
            100
          );
          return (
            <Card key={goal.id}>
              <CardHeader>
                <CardTitle>{goal.name}</CardTitle>
                {goal.deadline && (
                  <p className="text-sm text-muted-foreground">
                    Até {goal.deadline}
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={percent} />
                <p className="text-lg font-semibold">
                  {formatBRL(goal.currentBrl)} / {formatBRL(goal.targetBrl)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {percent.toFixed(0)}% concluído · faltam{" "}
                  {formatBRL(Math.max(goal.targetBrl - goal.currentBrl, 0))}
                </p>
                <form action={updateGoalProgressAction} className="flex gap-2">
                  <input type="hidden" name="id" value={goal.id} />
                  <Input
                    name="currentBrl"
                    type="number"
                    step="0.01"
                    defaultValue={goal.currentBrl}
                  />
                  <Button type="submit" size="sm" variant="secondary">
                    Atualizar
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
