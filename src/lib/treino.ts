export type Exercicio = {
  id: string;
  nome: string;
  grupo: string;
  tipo: string;
  regiao_trabalhada: string;
  contraindicado_para: string[];
  padrao?: string | null;
  nivel_min?: number;
};

export type Respostas = {
  nome: string;
  idade: string;
  sexo: string;
  peso: string;
  altura: string;
  tempoTreino: string;
  frequencia: string;
  objetivos: string[];
  temLesao: boolean | null;
  regioesLesao: string[];
  lesaoOutra: string;
  temDeficiencia: boolean | null;
  deficienciaDescricao: string;
  condicoes: string[];
  condicaoOutra: string;
  dor: string;
  consentimento: boolean;
};

export const respostasVazias = (): Respostas => ({
  nome: "", idade: "", sexo: "", peso: "", altura: "",
  tempoTreino: "", frequencia: "", objetivos: [],
  temLesao: null, regioesLesao: [], lesaoOutra: "",
  temDeficiencia: null, deficienciaDescricao: "",
  condicoes: [], condicaoOutra: "", dor: "", consentimento: false,
});

export const TEMPOS = ["Nunca treinei", "Menos de 3 meses", "3 a 12 meses", "Mais de 1 ano", "Mais de 3 anos"];
export const FREQUENCIAS = ["2", "3", "4", "5 ou mais"];
export const OBJETIVOS = ["Emagrecer", "Ganhar massa muscular", "Condicionamento", "Saúde e bem-estar", "Reabilitação"];
export const REGIOES = ["Ombro", "Joelho", "Lombar", "Cervical", "Quadril", "Tornozelo", "Punho", "Outra"];
export const CONDICOES = ["Hipertensão", "Diabetes", "Problema cardíaco", "Asma", "Gestante", "Nenhuma", "Outra"];

export type Nivel = "Adaptação" | "Iniciante" | "Intermediário" | "Avançado";

export function calcularNivel(tempo: string): Nivel {
  if (tempo === "Nunca treinei") return "Adaptação";
  if (tempo === "Menos de 3 meses") return "Iniciante";
  if (tempo === "Mais de 3 anos") return "Avançado";
  return "Intermediário";
}

export function precisaModoConservador(r: Pick<Respostas, "condicoes" | "temDeficiencia">): boolean {
  const riscos = ["Hipertensão", "Problema cardíaco", "Gestante"];
  return r.temDeficiencia === true || r.condicoes.some((c) => riscos.includes(c));
}

export type ItemTreino = { nome: string; series: string; repeticoes: string; descanso: string };
export type DiaTreino = { dia: number; titulo: string; itens: ItemTreino[]; observacao?: string | undefined };
export type Treino = {
  nivel: Nivel;
  objetivo: string;
  conservador: boolean;
  prioridade: boolean;
  dias: DiaTreino[];
};

const regiaoSlug = (r: string) =>
  r.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Remove exercises contraindicated for any injured region. */
export function exerciciosSeguros(lista: Exercicio[], regioesLesao: string[]): Exercicio[] {
  const lesoes = regioesLesao.map(regiaoSlug);
  return lista.filter((e) => !e.contraindicado_para.some((c) => lesoes.includes(c)));
}

function escolher(seguros: Exercicio[], grupo: string, n: number, usados: Set<string>, preferirMaquina: boolean) {
  let cands = seguros.filter((e) => e.grupo === grupo && !usados.has(e.id));
  if (preferirMaquina) cands = [...cands].sort((a, b) => (a.tipo === "maquina" ? -1 : 0) - (b.tipo === "maquina" ? -1 : 0));
  if (cands.length < n) cands = [...cands, ...seguros.filter((e) => e.grupo === grupo && !cands.includes(e))];
  const sel = cands.slice(0, n);
  sel.forEach((e) => usados.add(e.id));
  return sel;
}

const NIVEL_NUM: Record<Nivel, number> = { "Adaptação": 0, "Iniciante": 1, "Intermediário": 2, "Avançado": 3 };

// Compound movements receive four sets at intermediate/advanced levels;
// isolation, core and beginner work remain at three sets.
const PRINCIPAIS = new Set([
  "leg-press", "leg-press-parcial", "agachamento-livre", "agachamento-smith",
  "agachamento-goblet", "hack-machine", "levantamento-terra", "stiff-halteres",
  "afundo", "bulgaro", "step-up-baixo", "elevacao-pelvica",
  "supino", "supino-maquina", "supino-reto", "supino-inclinado-halter",
  "puxada-frente", "remada-maquina", "remada-curvada", "remada-unilateral",
  "pulldown-triangulo", "desenvolvimento-maquina",
]);

/**
 * Lower-body selection by movement pattern: balance knee-dominant, hip-dominant,
 * glute, single-leg and calf work, respecting level and injuries.
 */
export function escolherInferior(seguros: Exercicio[], n: number, nivel: Nivel, usados: Set<string>, regioes: string[]): Exercicio[] {
  const nv = NIVEL_NUM[nivel];
  const lesoes = regioes.map(regiaoSlug);
  const joelho = lesoes.includes("joelho");
  const lombar = lesoes.includes("lombar");
  // Pattern order per situation (most important first).
  let ordem: string[];
  if (joelho) ordem = ["quadril", "gluteo", "joelho", "gluteo", "quadril", "panturrilha"]; // posterior chain first, knee work partial range
  else if (lombar) ordem = ["joelho", "gluteo", "quadril", "gluteo", "joelho", "panturrilha"]; // machines with support
  else if (nv === 0) ordem = ["joelho", "quadril", "gluteo", "panturrilha"];
  else if (nv === 1) ordem = ["joelho", "quadril", "gluteo", "joelho", "panturrilha"];
  else ordem = ["joelho", "quadril", "unilateral", "gluteo", "joelho", "quadril", "panturrilha"];

  const pool = seguros.filter((e) => e.grupo === "pernas" && (e.nivel_min ?? 0) <= nv);
  // More advanced students get the harder variation first; beginners the easiest.
  const rank = (e: Exercicio) => (nv >= 2 ? -(e.nivel_min ?? 0) : (e.nivel_min ?? 0)) + (nv <= 1 && e.tipo === "maquina" ? -2 : 0);
  const sel: Exercicio[] = [];
  for (const pad of [...ordem, ...ordem]) {
    if (sel.length >= n) break;
    const c = pool.filter((e) => e.padrao === pad && !usados.has(e.id)).sort((a, b) => rank(a) - rank(b))[0];
    if (c) { sel.push(c); usados.add(c.id); }
  }
  for (const e of [...pool].sort((a, b) => rank(a) - rank(b))) { if (sel.length >= n) break; if (!usados.has(e.id)) { sel.push(e); usados.add(e.id); } }
  return sel;
}

function obsInferior(regioes: string[], nivel: Nivel, objetivos: string[]): string {
  const l = regioes.map(regiaoSlug);
  if (l.includes("joelho")) return "Joelho: amplitude sem dor, sem saltos e sem agachamento profundo. Movimento lento (3s na descida).";
  if (l.includes("lombar")) return "Lombar: use máquinas com apoio, abdômen firme e coluna neutra. Sem carga nas costas.";
  if (l.includes("tornozelo")) return "Tornozelo: prefira exercícios sentado ou deitado e evite impacto.";
  if (l.includes("quadril")) return "Quadril: amplitude confortável, sem dor na virilha.";
  if (objetivos.includes("Emagrecer")) return "Faça os exercícios de pernas em circuito, com pouco descanso.";
  if (nivel === "Adaptação" || nivel === "Iniciante") return "Priorize a técnica: carga leve e movimento controlado.";
  return "Termine cada série a 1–2 repetições da falha, sempre com boa técnica.";
}

const SPLITS: Record<string, { titulo: string; grupos: [string, number][] }> = {
  ADAPT_FULL: { titulo: "Adaptação — Corpo todo", grupos: [["pernas", 3], ["peito", 1], ["costas", 1], ["ombros", 1], ["core", 1]] },
  ADAPT_SUP: { titulo: "Adaptação A — Superior", grupos: [["peito", 1], ["costas", 2], ["ombros", 1], ["bracos", 2]] },
  ADAPT_INF: { titulo: "Adaptação B — Inferior e core", grupos: [["pernas", 4], ["core", 1]] },
  FULL: { titulo: "Corpo todo", grupos: [["pernas", 2], ["peito", 1], ["costas", 1], ["ombros", 1], ["core", 1]] },
  A: { titulo: "A — Peito, ombros e tríceps", grupos: [["peito", 3], ["ombros", 2], ["bracos", 1], ["core", 1]] },
  B: { titulo: "B — Costas e bíceps", grupos: [["costas", 3], ["bracos", 2], ["core", 1]] },
  C: { titulo: "C — Pernas e core", grupos: [["pernas", 5], ["core", 1]] },
  SUP: { titulo: "Superior", grupos: [["peito", 2], ["costas", 2], ["ombros", 1], ["bracos", 1]] },
  INF: { titulo: "Inferior e core", grupos: [["pernas", 4], ["core", 2]] },
  D_PEITO: { titulo: "A — Peito", grupos: [["peito", 4], ["core", 1]] },
  D_COSTAS: { titulo: "B — Costas", grupos: [["costas", 4], ["core", 1]] },
  D_PERNAS: { titulo: "C — Pernas", grupos: [["pernas", 6]] },
  D_OMBROS: { titulo: "D — Ombros", grupos: [["ombros", 4], ["core", 1]] },
  D_BRACOS: { titulo: "E — Braços e core", grupos: [["bracos", 4], ["core", 2]] },
};

export function gerarTreino(r: Respostas, catalogo: Exercicio[]): Treino {
  const nivelBase = calcularNivel(r.tempoTreino);
  const conservador = precisaModoConservador(r);
  // Conservative mode caps intensity at beginner level.
  const nivel: Nivel = conservador && (nivelBase === "Intermediário" || nivelBase === "Avançado") ? "Iniciante" : nivelBase;
  const regioes = r.temLesao ? r.regioesLesao.filter((x) => x !== "Outra") : [];
  const seguros = exerciciosSeguros(catalogo, regioes);
  const freq = r.frequencia === "5 ou mais" ? 5 : Math.min(5, Math.max(2, Number(r.frequencia) || 3));
  const elegiveis = seguros.filter((e) => (e.nivel_min ?? 0) <= NIVEL_NUM[nivel]);
  const emagrecer = r.objetivos.includes("Emagrecer");
  const preferirMaquina = nivel === "Adaptação" || nivel === "Iniciante" || conservador || regioes.includes("Lombar");

  let plano: string[];
  let reps: string; let descanso: string;
  if (nivel === "Adaptação") {
    plano = freq >= 4 && !conservador
      ? ["ADAPT_SUP", "ADAPT_INF", "ADAPT_SUP", "ADAPT_INF", "ADAPT_SUP"]
      : ["ADAPT_FULL", "CARDIO", "ADAPT_FULL", "CARDIO", "ADAPT_FULL"];
    reps = "12 a 15"; descanso = "90s";
  } else if (nivel === "Iniciante") {
    plano = freq >= 4 && !conservador ? ["SUP", "INF", "SUP", "INF", "SUP"] : ["FULL", "CARDIO", "FULL", "CARDIO", "FULL"];
    reps = "12 a 15"; descanso = "60 a 90s";
  } else if (nivel === "Intermediário") {
    plano = freq >= 4 ? ["SUP", "INF", "SUP", "INF", "CARDIO"] : ["A", "B", "C", "A", "B"];
    reps = "8 a 12"; descanso = "60 a 90s";
  } else {
    plano = ["D_PEITO", "D_COSTAS", "D_PERNAS", "D_OMBROS", "D_BRACOS"];
    reps = "8 a 12"; descanso = "90s";
  }
  if (conservador) { reps = "12 a 15"; descanso = "90 a 120s"; }

  // Adjust to weekly frequency: extra days become active recovery.
  const diasTreinoMax = conservador ? Math.min(3, freq) : freq;
  let contagem = 0;
  plano = plano.map((p) => {
    if (p === "CARDIO") return p;
    contagem++;
    return contagem > diasTreinoMax ? "CARDIO" : p;
  });

  const cardioIds = seguros.filter((e) => e.grupo === "cardio" && e.tipo === "cardio");
  const mob = seguros.filter((e) => e.grupo === "mobilidade");

  const dias: DiaTreino[] = plano.map((p, i) => {
    if (p === "CARDIO") {
      return {
        dia: i + 1,
        titulo: "Caminhada e mobilidade",
        itens: [
          { nome: cardioIds[0]?.nome ?? "Caminhada", series: "1", repeticoes: emagrecer && !conservador ? "30 a 40 min" : "20 a 30 min", descanso: "—" },
          ...mob.slice(0, 3).map((m) => ({ nome: m.nome, series: "2", repeticoes: "30 a 45s", descanso: "30s" })),
        ],
        observacao: "Intensidade leve: deve ser possível conversar durante a caminhada.",
      };
    }
    const split = SPLITS[p];
    if (!split) throw new Error(`Divisão de treino desconhecida: ${p}`);
    const usados = new Set<string>();
    const temInferior = split.grupos.some(([g]) => g === "pernas");
    const itens: ItemTreino[] = split.grupos.flatMap(([g, n]) =>
      (g === "pernas" ? escolherInferior(elegiveis, n, nivel, usados, regioes) : escolher(elegiveis, g, n, usados, preferirMaquina)).map((e) => ({
        nome: e.nome,
        series: (nivel === "Intermediário" || nivel === "Avançado") && e.grupo !== "core" && PRINCIPAIS.has(e.id) ? "4" : "3",
        repeticoes: e.id === "prancha" || e.id === "prancha-lateral" ? "30s" : e.grupo === "pernas" && e.padrao === "panturrilha" ? "15 a 20" : e.grupo === "pernas" && regioes.some((x) => ["Joelho", "Quadril", "Tornozelo"].includes(x)) ? "12 a 15" : reps,
        descanso: emagrecer && !conservador && nivel !== "Adaptação" ? "30 a 45s" : descanso,
      })),
    );
    if (emagrecer) {
      itens.push({ nome: `${cardioIds[1]?.nome ?? cardioIds[0]?.nome ?? "Bicicleta"} (final do treino)`, series: "1", repeticoes: conservador ? "15 min leve" : "20 min", descanso: "—" });
    } else if (r.objetivos.includes("Condicionamento")) {
      itens.push({ nome: `${cardioIds[0]?.nome ?? "Esteira"} (final do treino)`, series: "1", repeticoes: "15 min", descanso: "—" });
    }
    return {
      dia: i + 1,
      titulo: split.titulo,
      itens,
      observacao: "Peça ao professor para ajustar bancos, pinos e carga inicial dos aparelhos antes de executar. " + (conservador
        ? "Intensidade leve. Pare se sentir dor, tontura ou falta de ar."
        : nivel === "Adaptação"
          ? `Máquinas ou pesos leves, com ajuste e supervisão do professor. Movimento controlado, sem chegar à falha. Descanse 90s entre séries e evite treinar o mesmo grupo muscular em dias seguidos.${temInferior && regioes.length > 0 ? ` ${obsInferior(regioes, nivel, r.objetivos)}` : ""}`
          : temInferior && (regioes.length > 0 || split.grupos.length <= 3) ? obsInferior(regioes, nivel, r.objetivos) : emagrecer ? "Faça os exercícios em circuito, com pouco descanso entre eles." : "Priorize a técnica e o movimento controlado."),
    };
  });

  return { nivel, objetivo: r.objetivos.join(" + "), conservador, prioridade: conservador, dias };
}
