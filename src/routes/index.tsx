import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ClipboardList, Dumbbell, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import gym from "@/assets/arena-fitness-interior.jpeg.asset.json";
import { ArenaHeader } from "@/components/arena/ArenaHeader";
import { supabase } from "@/integrations/supabase/client";
import { Questionario } from "@/components/arena/Questionario";
import { Resultado } from "@/components/arena/Resultado";
import { gerarTreino, respostasVazias, soDigitos, type Exercicio, type Respostas, type Treino } from "@/lib/treino";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Arena Fitness — Seu treino provisório" },
      { name: "description", content: "Responda o questionário na recepção e receba seu treino provisório de 5 dias da Arena Fitness." },
      { property: "og:title", content: "Arena Fitness — Seu treino provisório" },
      { property: "og:description", content: "Questionário rápido e treino provisório de 5 dias em PDF." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const INATIVIDADE_MS = 2 * 60 * 1000;

function Index() {
  const [tela, setTela] = useState<"inicio" | "quest" | "resultado">("inicio");
  const [r, setR] = useState<Respostas>(respostasVazias);
  const [treino, setTreino] = useState<Treino | null>(null);
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState("");

  const limpar = useCallback(() => {
    setR(respostasVazias()); setTreino(null); setErro(""); setTela("inicio");
    window.scrollTo({ top: 0 });
  }, []);

  // Shared reception phone: wipe after 2 minutes idle.
  useEffect(() => {
    if (tela === "inicio") return;
    let t = setTimeout(limpar, INATIVIDADE_MS);
    const reset = () => { clearTimeout(t); t = setTimeout(limpar, INATIVIDADE_MS); };
    const evs = ["pointerdown", "keydown", "scroll", "touchstart"];
    evs.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => { clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, reset)); };
  }, [tela, limpar]);

  const gerar = async () => {
    setGerando(true); setErro("");
    try {
      const { data: catalogo, error } = await supabase.from("exercicios").select("*");
      if (error || !catalogo?.length) throw error ?? new Error("sem exercícios");
      const t = gerarTreino(r, catalogo as Exercicio[]);
      const alunoId = crypto.randomUUID();
      const a = await supabase.from("alunos").insert({
        id: alunoId, nome: r.nome.trim(), idade: Number(r.idade), sexo: r.sexo,
        peso: Number(r.peso.replace(",", ".")), altura: Number(r.altura), whatsapp: soDigitos(r.whatsapp),
        nivel: t.nivel, prioridade: t.prioridade, consentimento_lgpd: r.consentimento,
      });
      if (a.error) throw a.error;
      const [q, tr] = await Promise.all([
        supabase.from("respostas_questionario").insert({
          aluno_id: alunoId, tempo_treino: r.tempoTreino, frequencia: r.frequencia, objetivo: r.objetivo,
          tem_lesao: !!r.temLesao, regioes_lesao: r.regioesLesao, lesao_outra: r.lesaoOutra || null,
          tem_deficiencia: !!r.temDeficiencia, deficiencia_descricao: r.deficienciaDescricao || null,
          condicoes_saude: r.condicoes, condicao_outra: r.condicaoOutra || null, dor_movimento: r.dor || null,
        }),
        supabase.from("treinos_provisorios").insert({
          aluno_id: alunoId, nivel: t.nivel, objetivo: t.objetivo, modo_conservador: t.conservador, treino: t.dias,
        }),
      ]);
      if (q.error || tr.error) throw q.error ?? tr.error;
      setTreino(t); setTela("resultado"); window.scrollTo({ top: 0 });
    } catch (e) {
      console.error(e);
      setErro("Não foi possível gerar o treino. Verifique a internet e tente novamente.");
    } finally {
      setGerando(false);
    }
  };

  if (tela === "quest") {
    return (
      <>
        <Questionario r={r} set={(p) => setR((s) => ({ ...s, ...p }))} onVoltarInicio={limpar} onGerar={gerar} gerando={gerando} />
        {erro && <p className="fixed inset-x-4 bottom-4 rounded-xl bg-destructive p-3 text-center text-sm text-destructive-foreground">{erro}</p>}
      </>
    );
  }
  if (tela === "resultado" && treino) {
    return <Resultado treino={treino} nome={r.nome.trim()} onProximo={limpar} />;
  }

  return (
    <div className="min-h-dvh">
      <ArenaHeader />
      <main>
        <section className="welcome-hero flex items-center">
          <img src={gym.url} alt="Equipamentos de musculação da Arena Fitness" width={1600} height={1066} className="welcome-image" />
          <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-6">
            <div className="animate-rise max-w-lg">
              <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase text-primary"><span className="h-px w-8 bg-primary" />Seu treino começa aqui</p>
              <h1 className="font-display text-7xl leading-[0.92] sm:text-8xl lg:text-9xl">ARENA<br /><span className="text-primary">FITNESS</span><span className="text-primary">.</span></h1>
              <h2 className="mt-6 text-2xl font-semibold sm:text-3xl">Vamos montar seu treino?</h2>
              <p className="mt-3 max-w-sm text-base leading-relaxed text-muted-foreground sm:text-lg">Cada aluno tem um ponto de partida. Responda o questionário e receba seu treino provisório de 5 dias.</p>
              <Button variant="arena" size="touch" onClick={() => setTela("quest")} className="mt-7 max-w-sm justify-between px-5">Começar meu treino <ArrowRight aria-hidden="true" /></Button>
              <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" />Seus dados são exclusivos da equipe ARENA.</p>
            </div>
          </div>
        </section>
        <section className="border-y border-border bg-surface">
          <div className="mx-auto grid max-w-6xl grid-cols-3 px-5 py-7 sm:gap-8 sm:px-6 sm:py-9">
            {[
              { icon: ClipboardList, number: "01", title: "Seu perfil", detail: "Dados e experiência" },
              { icon: Dumbbell, number: "02", title: "Seu objetivo", detail: "Um treino para você" },
              { icon: ShieldCheck, number: "03", title: "Seu cuidado", detail: "Saúde em primeiro lugar" },
            ].map(({ icon: Icon, number, title, detail }) => <div key={number} className="flex min-w-0 flex-col gap-3 border-l border-border pl-3 first:border-l-0 first:pl-0 sm:flex-row sm:items-center sm:gap-4 sm:pl-8"><Icon className="h-5 w-5 shrink-0 text-primary sm:h-6 sm:w-6" /><div><p className="text-sm font-semibold sm:text-base">{title}</p><p className="mt-1 hidden text-sm text-muted-foreground sm:block">{detail}</p></div><span className="ml-auto hidden font-display text-3xl text-muted-foreground/40 lg:block">{number}</span></div>)}
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-muted-foreground sm:px-6"><span>ARENA FITNESS · Treino provisório</span><Link to="/privacidade" className="underline underline-offset-4">Política de privacidade</Link></footer>
    </div>
  );
}
