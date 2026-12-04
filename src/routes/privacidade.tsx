import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ArenaHeader } from "@/components/arena/ArenaHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de privacidade — Arena Fitness" },
      { name: "description", content: "Como a Arena Fitness trata seus dados pessoais e de saúde, conforme a LGPD." },
      { property: "og:title", content: "Política de privacidade — Arena Fitness" },
      { property: "og:description", content: "Como tratamos seus dados pessoais e de saúde (LGPD)." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Privacidade,
});

const secoes: [string, string][] = [
  ["Quais dados coletamos", "Nome, idade, sexo, peso, altura, telefone para contato e informações sobre experiência de treino, objetivo, lesões, limitações de movimento, condições de saúde e dores relatadas."],
  ["Para que usamos", "Exclusivamente para montar seu treino provisório em PDF e permitir que o professor da Arena Fitness prepare seu treino definitivo com segurança."],
  ["Base legal", "Dados de saúde são dados sensíveis (art. 11 da LGPD). Só os tratamos com o seu consentimento, dado por você no questionário."],
  ["Quem tem acesso", "Somente a equipe da Arena Fitness. Os dados não ficam visíveis no celular da recepção depois do atendimento e não são vendidos nem compartilhados para publicidade."],
  ["Seus direitos", "Você pode pedir acesso, correção ou exclusão dos seus dados, ou revogar o consentimento a qualquer momento, falando com a recepção da academia."],
  ["Retenção", "Mantemos os dados enquanto você for aluno ou pelo prazo necessário para cumprir obrigações legais."],
];

function Privacidade() {
  return (
    <div className="min-h-dvh">
      <ArenaHeader compact />
      <div className="phone-page mx-auto max-w-3xl sm:py-12">
      <Button variant="ghost" asChild className="mb-7 px-0 text-muted-foreground hover:bg-transparent hover:text-foreground"><Link to="/"><ArrowLeft />Voltar ao início</Link></Button>
      <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase text-primary"><ShieldCheck className="h-4 w-4" />Transparência e cuidado</p>
      <h1 className="font-display text-4xl sm:text-6xl">Política de privacidade</h1>
      <p className="mt-3 text-sm text-muted-foreground">Lei Geral de Proteção de Dados (Lei 13.709/2018)</p>
      <div className="mt-8 border-t border-border">
        {secoes.map(([t, d], i) => (
          <section key={t} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3 border-b border-border py-6 sm:grid-cols-[44px_minmax(0,1fr)] sm:gap-6">
            <span className="font-display text-2xl text-primary">0{i + 1}</span>
            <div><h2 className="text-lg font-semibold">{t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{d}</p></div>
          </section>
        ))}
      </div>
      <Button variant="arenaOutline" size="touch" asChild className="mt-8"><Link to="/"><ArrowLeft />Voltar ao início</Link></Button>
      </div>
    </div>
  );
}
