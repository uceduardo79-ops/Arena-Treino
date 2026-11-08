import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import logo from "@/assets/arena-logo.png";
import {
  CONDICOES, FREQUENCIAS, OBJETIVOS, REGIOES, TEMPOS,
  mascaraWhatsapp, whatsappValido, type Respostas,
} from "@/lib/treino";

type Props = {
  r: Respostas;
  set: (p: Partial<Respostas>) => void;
  onVoltarInicio: () => void;
  onGerar: () => void;
  gerando: boolean;
};

function Label({ children }: { children: ReactNode }) {
  return <label className="mb-2 block text-sm font-medium text-muted-foreground">{children}</label>;
}
function Pergunta({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-lg font-semibold">{children}</h2>;
}
function Erro({ msg }: { msg?: string | undefined }) {
  return msg ? <p className="mt-1 text-sm text-destructive">{msg}</p> : null;
}
function Opcoes({ opcoes, valor, onChange, cols = 1 }: { opcoes: string[]; valor: string; onChange: (v: string) => void; cols?: number }) {
  return (
    <div className={cols === 2 ? "grid grid-cols-2 gap-2" : cols === 4 ? "grid grid-cols-2 gap-2 min-[360px]:grid-cols-4" : "grid gap-2"}>
      {opcoes.map((o) => (
        <Button variant="choice" size="touch" key={o} type="button" data-on={valor === o} onClick={() => onChange(o)}>{o}</Button>
      ))}
    </div>
  );
}
function SimNao({ valor, onChange }: { valor: boolean | null; onChange: (v: boolean) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button variant="choice" size="touch" type="button" data-on={valor === true} onClick={() => onChange(true)}>Sim</Button>
      <Button variant="choice" size="touch" type="button" data-on={valor === false} onClick={() => onChange(false)}>Não</Button>
    </div>
  );
}

function validarEtapa1(r: Respostas) {
  const e: Partial<Record<"nome"|"idade"|"sexo"|"peso"|"altura"|"whatsapp", string>> = {};
  if (r.nome.trim().split(/\s+/).length < 2 || r.nome.trim().length > 120) e.nome = "Informe nome e sobrenome.";
  const idade = Number(r.idade);
  if (!Number.isInteger(idade) || idade < 12 || idade > 100) e.idade = "Idade entre 12 e 100 anos.";
  if (!r.sexo) e.sexo = "Selecione uma opção.";
  const peso = Number(r.peso.replace(",", "."));
  if (!(peso >= 30 && peso <= 300)) e.peso = "Peso entre 30 e 300 kg.";
  const alt = Number(r.altura);
  if (!(alt >= 120 && alt <= 230)) e.altura = "Altura entre 120 e 230 cm.";
  if (!whatsappValido(r.whatsapp)) e.whatsapp = "WhatsApp com DDD, ex.: (11) 91234-5678.";
  return e;
}

export function Questionario({ r, set, onVoltarInicio, onGerar, gerando }: Props) {
  const [etapa, setEtapa] = useState(1);
  const [erros, setErros] = useState<Partial<Record<"nome"|"idade"|"sexo"|"peso"|"altura"|"whatsapp", string>>>({});

  const podeContinuar =
    etapa === 2 ? !!(r.tempoTreino && r.frequencia && r.objetivo) :
    etapa === 3 ? r.temLesao !== null && r.temDeficiencia !== null && r.condicoes.length > 0 &&
      (!r.temLesao || r.regioesLesao.length > 0) : true;

  const continuar = () => {
    if (etapa === 1) {
      const e = validarEtapa1(r);
      setErros(e);
      if (Object.keys(e).length) return;
    }
    setEtapa((s) => s + 1);
    window.scrollTo({ top: 0 });
  };
  const voltar = () => (etapa === 1 ? onVoltarInicio() : setEtapa((s) => s - 1));

  const toggle = (lista: string[], v: string) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v]);

  return (
    <div className="phone-page mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <img src={logo} alt="Arena Fitness" className="h-10 w-auto" />
        <span className="shrink-0 text-sm text-muted-foreground">Etapa {etapa} de 4</span>
      </header>
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${etapa * 25}%` }} />
      </div>

      <main key={etapa} className="animate-rise mt-7 flex-1">
        {etapa === 1 && (
          <div className="space-y-4">
            <h1 className="font-display text-4xl">Seus dados</h1>
            <div><Label>Nome completo</Label><input aria-label="Nome completo" className="field" autoComplete="off" autoCapitalize="words" value={r.nome} maxLength={120} onChange={(e) => set({ nome: e.target.value })} /><Erro msg={erros.nome} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Idade</Label><input aria-label="Idade" className="field" inputMode="numeric" value={r.idade} onChange={(e) => set({ idade: e.target.value.replace(/\D/g, "").slice(0, 3) })} /><Erro msg={erros.idade} /></div>
              <div><Label>Sexo</Label>
                <select aria-label="Sexo" className="field" value={r.sexo} onChange={(e) => set({ sexo: e.target.value })}>
                  <option value="">Selecione</option><option>Feminino</option><option>Masculino</option><option>Prefiro não informar</option>
                </select><Erro msg={erros.sexo} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Peso (kg)</Label><input aria-label="Peso (kg)" className="field" inputMode="decimal" value={r.peso} onChange={(e) => set({ peso: e.target.value.replace(/[^\d,.]/g, "").slice(0, 5) })} /><Erro msg={erros.peso} /></div>
              <div><Label>Altura (cm)</Label><input aria-label="Altura (cm)" className="field" inputMode="numeric" value={r.altura} onChange={(e) => set({ altura: e.target.value.replace(/\D/g, "").slice(0, 3) })} /><Erro msg={erros.altura} /></div>
            </div>
            <div><Label>WhatsApp com DDD</Label><input aria-label="WhatsApp com DDD" autoComplete="off" className="field" inputMode="tel" placeholder="(11) 91234-5678" value={r.whatsapp} onChange={(e) => set({ whatsapp: mascaraWhatsapp(e.target.value) })} /><Erro msg={erros.whatsapp} /></div>
          </div>
        )}

        {etapa === 2 && (
          <div className="space-y-7">
            <h1 className="font-display text-4xl">Experiência</h1>
            <div><Pergunta>Há quanto tempo você treina?</Pergunta><Opcoes opcoes={TEMPOS} valor={r.tempoTreino} onChange={(v) => set({ tempoTreino: v })} /></div>
            <div><Pergunta>Quantas vezes por semana você consegue treinar?</Pergunta><Opcoes cols={4} opcoes={FREQUENCIAS} valor={r.frequencia} onChange={(v) => set({ frequencia: v })} /></div>
            <div><Pergunta>Qual é o seu objetivo principal?</Pergunta><Opcoes opcoes={OBJETIVOS} valor={r.objetivo} onChange={(v) => set({ objetivo: v })} /></div>
          </div>
        )}

        {etapa === 3 && (
          <div className="space-y-7">
            <h1 className="font-display text-4xl">Saúde</h1>
            <div>
              <Pergunta>Você tem alguma lesão?</Pergunta>
              <SimNao valor={r.temLesao} onChange={(v) => set({ temLesao: v, ...(v ? {} : { regioesLesao: [], lesaoOutra: "" }) })} />
              {r.temLesao && (
                <div className="animate-rise mt-3">
                  <Label>Marque as regiões</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {REGIOES.map((g) => (
                      <Button variant="choice" size="touch" key={g} type="button" data-on={r.regioesLesao.includes(g)} onClick={() => set({ regioesLesao: toggle(r.regioesLesao, g) })}>{g}</Button>
                    ))}
                  </div>
                  {r.regioesLesao.includes("Outra") && <input className="field mt-2" placeholder="Qual região?" maxLength={200} value={r.lesaoOutra} onChange={(e) => set({ lesaoOutra: e.target.value })} />}
                </div>
              )}
            </div>
            <div>
              <Pergunta>Você tem alguma deficiência física ou limitação de movimento?</Pergunta>
              <SimNao valor={r.temDeficiencia} onChange={(v) => set({ temDeficiencia: v })} />
              {r.temDeficiencia && <input className="field animate-rise mt-2" placeholder="Descreva brevemente" maxLength={300} value={r.deficienciaDescricao} onChange={(e) => set({ deficienciaDescricao: e.target.value })} />}
            </div>
            <div>
              <Pergunta>Tem alguma condição de saúde?</Pergunta>
              <div className="grid grid-cols-2 gap-2">
                {CONDICOES.map((c) => (
                  <Button variant="choice" size="touch" key={c} type="button" data-on={r.condicoes.includes(c)}
                    onClick={() => set({ condicoes: c === "Nenhuma" ? (r.condicoes.includes("Nenhuma") ? [] : ["Nenhuma"]) : toggle(r.condicoes.filter((x) => x !== "Nenhuma"), c) })}>{c}</Button>
                ))}
              </div>
              {r.condicoes.includes("Outra") && <input className="field mt-2" placeholder="Qual condição?" maxLength={200} value={r.condicaoOutra} onChange={(e) => set({ condicaoOutra: e.target.value })} />}
            </div>
            <div>
              <Pergunta>Sente dor ao fazer algum movimento?</Pergunta>
              <textarea className="field min-h-24 py-3" placeholder="Opcional — ex.: dor no joelho ao agachar" maxLength={500} value={r.dor} onChange={(e) => set({ dor: e.target.value })} />
            </div>
          </div>
        )}

        {etapa === 4 && (
          <div className="space-y-5">
            <h1 className="font-display text-4xl">Confirme suas respostas</h1>
            <div className="card-dark divide-y divide-border text-sm">
              {[
                ["Nome", r.nome], ["Idade", `${r.idade} anos`], ["Sexo", r.sexo],
                ["Peso / altura", `${r.peso} kg • ${r.altura} cm`], ["WhatsApp", r.whatsapp],
                ["Experiência", r.tempoTreino], ["Frequência", `${r.frequencia}x por semana`], ["Objetivo", r.objetivo],
                ["Lesões", r.temLesao ? r.regioesLesao.map((x) => (x === "Outra" && r.lesaoOutra ? r.lesaoOutra : x)).join(", ") : "Nenhuma"],
                ["Limitação", r.temDeficiencia ? r.deficienciaDescricao || "Sim" : "Não"],
                ["Condições", r.condicoes.map((x) => (x === "Outra" && r.condicaoOutra ? r.condicaoOutra : x)).join(", ")],
                ...(r.dor ? [["Dor", r.dor]] : []),
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-4 py-3">
                  <span className="text-muted-foreground">{k}</span><span className="min-w-0 break-words text-right font-medium">{v}</span>
                </div>
              ))}
            </div>
            <label className="card-dark flex cursor-pointer items-start gap-3 p-4">
              <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-primary" checked={r.consentimento} onChange={(e) => set({ consentimento: e.target.checked })} />
              <span className="text-sm">Autorizo a Arena Fitness a usar meus dados de saúde para montar meu treino.</span>
            </label>
          </div>
        )}
      </main>

      <div className="mt-8 space-y-3">
        {etapa < 4 ? (
          <Button variant="arena" size="touch" disabled={!podeContinuar} onClick={continuar}>Continuar</Button>
        ) : (
          <Button variant="arena" size="touch" disabled={!r.consentimento || gerando} onClick={onGerar}>{gerando ? "Gerando..." : "Gerar meu treino"}</Button>
        )}
        <Button variant="ghost" size="touch" className="w-full min-h-12 text-sm font-medium text-muted-foreground" onClick={voltar}>Voltar</Button>
        <p className="text-center text-xs text-muted-foreground">
          <Link to="/privacidade" className="underline">Política de privacidade (LGPD)</Link>
        </p>
      </div>
    </div>
  );
}
