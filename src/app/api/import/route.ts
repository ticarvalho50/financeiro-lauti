import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { transactions, imports } from "@/lib/db/schema";
import { nowISO, toAmountBrl } from "@/lib/utils";

function parseCSV(text: string): string[][] {
  const lines = text.trim().split(/\r?\n/);
  return lines.map((line) => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if ((ch === "," || ch === ";") && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else current += ch;
    }
    result.push(current.trim());
    return result;
  });
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const accountId = Number(formData.get("accountId"));
    const defaultType = String(formData.get("type") || "expense");

    if (!file || !accountId) {
      return NextResponse.json(
        { error: "Arquivo e conta são obrigatórios" },
        { status: 400 }
      );
    }

    const text = await file.text();
    const rows = parseCSV(text);
    if (rows.length < 2) {
      return NextResponse.json({ error: "CSV vazio ou inválido" }, { status: 400 });
    }

    const header = rows[0].map((h) => h.toLowerCase());
    const dateIdx = header.findIndex((h) =>
      ["data", "date", "dt"].includes(h)
    );
    const descIdx = header.findIndex((h) =>
      ["descricao", "descrição", "description", "memo", "historico"].some(
        (x) => h.includes(x)
      )
    );
    const amountIdx = header.findIndex((h) =>
      ["valor", "amount", "value", "quantia"].includes(h)
    );

    if (dateIdx < 0 || amountIdx < 0) {
      return NextResponse.json(
        {
          error:
            "CSV deve ter colunas de data e valor (ex: data, descricao, valor). Separador , ou ;",
        },
        { status: 400 }
      );
    }

    const db = getDb();
    let imported = 0;

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (row.length < 2) continue;

      const rawAmount = parseFloat(
        row[amountIdx].replace(/[^\d.,-]/g, "").replace(",", ".")
      );
      if (isNaN(rawAmount)) continue;

      const amount = Math.abs(rawAmount);
      const type =
        rawAmount < 0
          ? defaultType === "income"
            ? "expense"
            : "expense"
          : defaultType === "expense"
            ? "income"
            : defaultType;

      let date = row[dateIdx];
      if (date.includes("/")) {
        const [d, m, y] = date.split("/");
        date = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
      }

      const description =
        descIdx >= 0 ? row[descIdx] : `Importado linha ${i + 1}`;

      await db.insert(transactions).values({
        accountId,
        categoryId: null,
        date,
        description,
        amount,
        currency: "BRL",
        exchangeRate: 1,
        amountBrl: toAmountBrl(amount, "BRL", 1),
        type: type as "income" | "expense",
        createdAt: nowISO(),
      });
      imported++;
    }

    await db.insert(imports).values({
      filename: file.name,
      status: "success",
      rowsImported: imported,
      createdAt: nowISO(),
    });

    return NextResponse.json({ success: true, imported });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Falha na importação" }, { status: 500 });
  }
}
