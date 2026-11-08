import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/arena-logo.png";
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
      { property: "og:description", content: "Questionário rápido e treino provisório de 5 dias por WhatsApp ou PDF." },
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
    return <Resultado treino={treino} nome={r.nome.trim()} whatsapp={r.whatsapp} onProximo={limpar} />;
  }

  return (
    <div className="phone-page mx-auto flex min-h-dvh max-w-md flex-col sm:px-6">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <img src={logo} alt="Arena Fitness" className="animate-rise h-20 w-auto sm:h-[124px]" />
        <p className="font-display animate-rise mt-4 text-4xl [animation-delay:80ms]">
          ARENA <span className="text-primary">FITNESS</span>
        </p>
        <p className="animate-rise mt-6 text-xs font-bold text-primary [animation-delay:160ms]">BEM-VINDO</p>
        <h1 className="font-display animate-rise mt-2 text-4xl leading-none sm:text-5xl [animation-delay:200ms]">Vamos montar seu treino?</h1>
        <p className="animate-rise mt-4 text-muted-foreground [animation-delay:260ms]">
          Responda algumas perguntas e receba seu treino provisório de 5 dias.
        </p>
        <Button variant="arena" size="touch"
          onClick={() => setTela("quest")}
          className="animate-rise mt-6 grid w-full grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-3xl px-5 py-4 text-left [animation-delay:320ms]"
        >
          <span className="min-w-0">
            <span className="font-display block text-3xl leading-none">ALUNO</span>
            <span className="mt-1 block text-sm font-medium">Responder o questionário e receber meu treino</span>
          </span>
          <ChevronRight className="h-7 w-7 shrink-0" />
        </Button>
      </div>
       <p className="mt-5 text-center text-xs text-muted-foreground">Os dados de saúde ficam visíveis só para a equipe.</p>
    </div>
  );
}
