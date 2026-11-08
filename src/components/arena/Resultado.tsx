import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Download, FileText, ShieldCheck } from "lucide-react";
import { ArenaHeader } from "@/components/arena/ArenaHeader";
import logo from "@/assets/arena-logo.png";
import { gerarPdf, baixarBlob } from "@/lib/pdf";
import { type Treino } from "@/lib/treino";

type Props = { treino: Treino; nome: string; onProximo: () => void };

export function Resultado({ treino, nome, onProximo }: Props) {
  const arquivo = `treino-arena-${(nome.split(" ")[0] ?? "aluno").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.pdf`;

  const baixar = async () => baixarBlob(await gerarPdf(treino, nome, logo), arquivo);

  return (
    <div className="min-h-dvh">
      <ArenaHeader />
      <div className="phone-page mx-auto max-w-2xl py-10 sm:py-14">
      <div className="animate-pop mb-6 grid h-14 w-14 place-items-center rounded-full bg-success/15">
        <Check className="h-7 w-7 text-success" strokeWidth={2} />
      </div>
      <p className="text-xs font-semibold uppercase text-success">Pronto para começar</p>
      <h1 className="font-display animate-rise mt-3 text-5xl sm:text-6xl">Treino gerado!</h1>
      <p className="mt-3 text-lg text-muted-foreground">{nome.split(" ")[0]}, este é o seu ponto de partida.</p>
      <div className="mt-7 flex flex-wrap gap-3 border-y border-border py-4 text-sm"><span className="font-semibold text-primary">{treino.nivel}</span><span className="text-muted-foreground">·</span><span>{treino.objetivo}</span><span className="text-muted-foreground">·</span><span>5 dias</span></div>
      {treino.prioridade && (
        <p className="mt-4 border-l-2 border-primary bg-primary/10 px-4 py-3 text-sm font-semibold text-primary">PRIORIDADE — avaliação do professor</p>
      )}
      <div className="mt-7 flex items-center gap-4"><FileText className="h-8 w-8 shrink-0 text-primary" /><div><h2 className="font-semibold">Seu treino em PDF</h2><p className="mt-1 text-sm text-muted-foreground">Exercícios, séries e orientações reunidos.</p></div></div>
      <div className="mt-5 w-full">
        <Button variant="arena" size="touch" className="justify-between px-5" onClick={baixar}>Baixar PDF<Download aria-hidden="true" /></Button>
      </div>
      <div className="mt-7 flex items-start gap-3 border-b border-border pb-7"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" /><div><p className="text-sm text-muted-foreground">Treino provisório. O professor montará o treino definitivo no app.</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Procure liberação médica se tiver condição de saúde ou dor. Este treino não substitui avaliação profissional.</p></div></div>
      <Button variant="arenaOutline" size="touch" className="mt-7 justify-between px-5" onClick={onProximo}>Atender próximo aluno<ArrowRight /></Button>
      </div>
    </div>
  );
}
