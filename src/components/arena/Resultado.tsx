import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Check, Download, MessageCircle } from "lucide-react";
import logo from "@/assets/arena-logo.png";
import { gerarPdf, blobParaBase64, baixarBlob } from "@/lib/pdf";
import { mascaraWhatsapp, soDigitos, whatsappValido, type Treino } from "@/lib/treino";
import { enviarTreinoWhatsapp } from "@/lib/whatsapp.functions";

type Props = { treino: Treino; nome: string; whatsapp: string; onProximo: () => void };

export function Resultado({ treino, nome, whatsapp, onProximo }: Props) {
  const [tel, setTel] = useState(whatsapp);
  const [status, setStatus] = useState<"idle" | "enviando" | "ok" | "erro">("idle");
  const enviar = useServerFn(enviarTreinoWhatsapp);
  const arquivo = `treino-arena-${(nome.split(" ")[0] ?? "aluno").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.pdf`;

  const baixar = async () => baixarBlob(await gerarPdf(treino, nome, logo), arquivo);

  const enviarWhats = async () => {
    setStatus("enviando");
    try {
      const pdf = await gerarPdf(treino, nome, logo);
      const res = await enviar({ data: { telefone: soDigitos(tel), nome, pdfBase64: await blobParaBase64(pdf), arquivo } });
      setStatus(res.ok ? "ok" : "erro");
    } catch {
      setStatus("erro");
    }
  };

  return (
    <div className="phone-page mx-auto flex min-h-dvh max-w-md flex-col items-center text-center">
      <img src={logo} alt="Arena Fitness" className="animate-rise h-[72px] w-auto" />
      <div className="animate-pop mt-8 grid h-20 w-20 place-items-center rounded-full bg-primary shadow-[var(--glow-primary)]">
        <Check className="h-10 w-10 text-primary-foreground" strokeWidth={3} />
      </div>
      <h1 className="font-display animate-rise mt-5 text-5xl">Treino gerado!</h1>
      <span className="mt-3 rounded-full border border-primary px-4 py-1 text-sm font-semibold text-primary">Nível: {treino.nivel}</span>
      {treino.prioridade && (
        <p className="mt-3 rounded-xl bg-muted px-4 py-2 text-xs font-semibold text-primary">PRIORIDADE — avaliação do professor</p>
      )}

      <div className="mt-8 w-full space-y-3 text-left">
        <label className="block text-sm font-medium text-muted-foreground">Confirme o WhatsApp do aluno</label>
        <input aria-label="WhatsApp do aluno" autoComplete="off" className="field" inputMode="tel" value={tel} onChange={(e) => { setTel(mascaraWhatsapp(e.target.value)); setStatus("idle"); }} />
        <Button variant="arena" size="touch" disabled={!whatsappValido(tel) || status === "enviando" || status === "ok"} onClick={enviarWhats}>
          <MessageCircle aria-hidden="true" />
          {status === "enviando" ? "Enviando..." : status === "ok" ? "Enviado no WhatsApp ✓" : "Receber treino no WhatsApp"}
        </Button>
        {status === "erro" && <p className="text-center text-sm font-medium text-destructive">Não foi possível enviar. Baixe o PDF.</p>}
        <Button variant="arenaOutline" size="touch" onClick={baixar}><Download aria-hidden="true" />Baixar PDF</Button>
      </div>

      <Button variant="ghost" size="touch" className="mt-6 min-h-12 font-semibold text-primary" onClick={onProximo}>Atender próximo aluno</Button>
      <p className="mt-4 text-xs text-muted-foreground">Treino provisório. O professor montará o treino definitivo no app.</p>
      <p className="mt-2 text-xs text-muted-foreground">Procure liberação médica se tiver condição de saúde ou dor. Este treino não substitui avaliação profissional.</p>
    </div>
  );
}
