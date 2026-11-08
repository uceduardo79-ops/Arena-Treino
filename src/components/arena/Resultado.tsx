import { Button } from "@/components/ui/button";
import { Check, Download } from "lucide-react";
import logo from "@/assets/arena-logo.png";
import { gerarPdf, baixarBlob } from "@/lib/pdf";
import { type Treino } from "@/lib/treino";

type Props = { treino: Treino; nome: string; onProximo: () => void };

export function Resultado({ treino, nome, onProximo }: Props) {
  const arquivo = `treino-arena-${(nome.split(" ")[0] ?? "aluno").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.pdf`;

  const baixar = async () => baixarBlob(await gerarPdf(treino, nome, logo), arquivo);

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
        <Button variant="arena" size="touch" onClick={baixar}><Download aria-hidden="true" />Baixar PDF</Button>
      </div>

      <Button variant="ghost" size="touch" className="mt-6 min-h-12 font-semibold text-primary" onClick={onProximo}>Atender próximo aluno</Button>
      <p className="mt-4 text-xs text-muted-foreground">Treino provisório. O professor montará o treino definitivo no app.</p>
      <p className="mt-2 text-xs text-muted-foreground">Procure liberação médica se tiver condição de saúde ou dor. Este treino não substitui avaliação profissional.</p>
    </div>
  );
}
