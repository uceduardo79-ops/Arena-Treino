import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  telefone: z.string().regex(/^[1-9][1-9]9\d{8}$/),
  nome: z.string().trim().min(1).max(120),
  pdfBase64: z.string().min(100).max(4_000_000),
  arquivo: z.string().max(120),
});

// Sends the workout PDF via the WhatsApp Cloud API (Meta).
export const enviarTreinoWhatsapp = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(async ({ data }) => {
    const token = process.env["WHATSAPP_TOKEN"];
    const phoneId = process.env["WHATSAPP_PHONE_NUMBER_ID"];
    if (!token || !phoneId) return { ok: false as const, erro: "WhatsApp não configurado" };

    const base = `https://graph.facebook.com/v21.0/${phoneId}`;
    const bytes = Uint8Array.from(atob(data.pdfBase64), (c) => c.charCodeAt(0));
    const form = new FormData();
    form.append("messaging_product", "whatsapp");
    form.append("type", "application/pdf");
    form.append("file", new Blob([bytes], { type: "application/pdf" }), data.arquivo);

    const up = await fetch(`${base}/media`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
    if (!up.ok) {
      console.error("WhatsApp media upload failed", up.status, await up.text());
      return { ok: false as const, erro: "upload" };
    }
    const { id } = (await up.json()) as { id: string };

    const msg = await fetch(`${base}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: `55${data.telefone}`,
        type: "document",
        document: { id, filename: data.arquivo, caption: `Olá, ${data.nome.split(" ")[0]}! Aqui está seu treino provisório da ARENA FITNESS. 💪` },
      }),
    });
    if (!msg.ok) {
      console.error("WhatsApp send failed", msg.status, await msg.text());
      return { ok: false as const, erro: "envio" };
    }
    return { ok: true as const };
  });
