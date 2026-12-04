import { describe, expect, it } from "vitest";
import { calcularNivel, exerciciosSeguros, gerarTreino, respostasVazias, type Exercicio } from "@/lib/treino";

const cat: Exercicio[] = [
  { id: "agachamento-livre", nome: "Agachamento", grupo: "pernas", tipo: "livre", regiao_trabalhada: "", contraindicado_para: ["joelho", "lombar"] },
  { id: "levantamento-terra", nome: "Terra", grupo: "pernas", tipo: "livre", regiao_trabalhada: "", contraindicado_para: ["lombar"] },
  { id: "remada-curvada", nome: "Remada curvada", grupo: "costas", tipo: "livre", regiao_trabalhada: "", contraindicado_para: ["lombar"] },
  { id: "cadeira-flexora", nome: "Flexora", grupo: "pernas", tipo: "maquina", regiao_trabalhada: "", contraindicado_para: [] },
];

describe("regras do treino", () => {
  it("níveis", () => {
    expect(calcularNivel("Nunca treinei")).toBe("Adaptação");
    expect(calcularNivel("Menos de 3 meses")).toBe("Iniciante");
    expect(calcularNivel("3 a 12 meses")).toBe("Intermediário");
    expect(calcularNivel("Mais de 1 ano")).toBe("Intermediário");
    expect(calcularNivel("Mais de 3 anos")).toBe("Avançado");
  });
  it("lesão lombar remove terra e remada curvada", () => {
    const ids = exerciciosSeguros(cat, ["Lombar"]).map((e) => e.id);
    expect(ids).toEqual(["cadeira-flexora"]);
  });
  it("adaptação com cinco visitas alterna superior e inferior com duas séries", () => {
    const t = gerarTreino({ ...respostasVazias(), tempoTreino: "Nunca treinei", frequencia: "5 ou mais", condicoes: ["Nenhuma"] }, cat);
    expect(t.dias).toHaveLength(5);
    expect(t.dias.map((d) => d.titulo)).toEqual(["Adaptação A — Superior", "Adaptação B — Inferior e core", "Adaptação A — Superior", "Adaptação B — Inferior e core", "Adaptação A — Superior"]);
    const inferiores = t.dias.filter((d) => d.titulo.includes("Inferior"));
    expect(inferiores.flatMap((d) => d.itens)).toHaveLength(2);
    inferiores.flatMap((d) => d.itens).forEach((i) => expect(i.series).toBe("2"));
  });
  it.each(["2", "3", "4"])("adaptação respeita %s visitas de musculação", (frequencia) => {
    const t = gerarTreino({ ...respostasVazias(), tempoTreino: "Nunca treinei", frequencia }, cat);
    expect(t.dias.filter((d) => d.titulo !== "Caminhada e mobilidade")).toHaveLength(Number(frequencia));
  });
  it("adaptação prefere máquinas, exclui nível avançado e mantém 90s mesmo para emagrecer", () => {
    const catalogo: Exercicio[] = [
      { id: "supino-avancado", nome: "Supino avançado", grupo: "peito", tipo: "livre", regiao_trabalhada: "", contraindicado_para: [], nivel_min: 3 },
      { id: "supino-halter", nome: "Supino com halteres", grupo: "peito", tipo: "livre", regiao_trabalhada: "", contraindicado_para: [], nivel_min: 0 },
      { id: "supino-maquina", nome: "Supino na máquina", grupo: "peito", tipo: "maquina", regiao_trabalhada: "", contraindicado_para: [], nivel_min: 0 },
    ];
    const r = { ...respostasVazias(), tempoTreino: "Nunca treinei", frequencia: "5 ou mais", objetivos: ["Emagrecer"] };
    const itens = gerarTreino(r, catalogo).dias.flatMap((d) => d.itens);
    expect(itens.find((i) => i.nome === "Supino na máquina")).toMatchObject({ series: "2", repeticoes: "12 a 15", descanso: "90s" });
    expect(itens.some((i) => i.nome === "Supino avançado")).toBe(false);
    const semMaquina = gerarTreino(r, catalogo.filter((e) => e.tipo !== "maquina")).dias.flatMap((d) => d.itens);
    expect(semMaquina.find((i) => i.nome === "Supino com halteres")?.series).toBe("2");
  });
  it("adaptação conservadora mantém três sessões e duas recuperações", () => {
    const t = gerarTreino({ ...respostasVazias(), tempoTreino: "Nunca treinei", frequencia: "5 ou mais", condicoes: ["Hipertensão"] }, cat);
    expect(t.dias.filter((d) => d.titulo === "Caminhada e mobilidade")).toHaveLength(2);
    expect(t.conservador).toBe(true);
  });
  it("iniciante com cinco visitas alterna superior e inferior", () => {
    const t = gerarTreino({ ...respostasVazias(), tempoTreino: "Menos de 3 meses", frequencia: "5 ou mais" }, cat);
    expect(t.dias.map((d) => d.titulo)).toEqual(["Superior", "Inferior e core", "Superior", "Inferior e core", "Superior"]);
  });
  it("hipertensão ativa modo conservador e prioridade", () => {
    const t = gerarTreino({ ...respostasVazias(), tempoTreino: "Mais de 3 anos", frequencia: "5 ou mais", condicoes: ["Hipertensão"] }, cat);
    expect(t.conservador).toBe(true);
    expect(t.prioridade).toBe(true);
  });
});

import { escolherInferior } from "@/lib/treino";
const pernas: Exercicio[] = [
  { id: "leg-press", nome: "Leg press", grupo: "pernas", tipo: "maquina", regiao_trabalhada: "", contraindicado_para: ["joelho"], padrao: "joelho", nivel_min: 0 },
  { id: "leg-press-parcial", nome: "Leg parcial", grupo: "pernas", tipo: "maquina", regiao_trabalhada: "", contraindicado_para: [], padrao: "joelho", nivel_min: 0 },
  { id: "agachamento-livre", nome: "Agachamento", grupo: "pernas", tipo: "livre", regiao_trabalhada: "", contraindicado_para: ["joelho", "lombar"], padrao: "joelho", nivel_min: 2 },
  { id: "bulgaro", nome: "Búlgaro", grupo: "pernas", tipo: "livre", regiao_trabalhada: "", contraindicado_para: ["joelho"], padrao: "unilateral", nivel_min: 3 },
  { id: "cadeira-flexora", nome: "Flexora", grupo: "pernas", tipo: "maquina", regiao_trabalhada: "", contraindicado_para: [], padrao: "quadril", nivel_min: 0 },
  { id: "ponte-gluteo", nome: "Ponte", grupo: "pernas", tipo: "livre", regiao_trabalhada: "", contraindicado_para: [], padrao: "gluteo", nivel_min: 0 },
];

describe("treino de inferiores", () => {
  it("no máximo 3 séries para pernas, mesmo no avançado", () => {
    const t = gerarTreino({ ...respostasVazias(), tempoTreino: "Mais de 3 anos", frequencia: "5 ou mais", objetivos: ["Ganhar massa muscular"], condicoes: ["Nenhuma"] }, pernas);
    const dia = t.dias.find((d) => d.titulo.includes("Pernas"));
    if (!dia) throw new Error("Dia de pernas ausente");
    expect(dia.itens.length).toBeGreaterThan(0);
    dia.itens.forEach((i) => expect(Number(i.series)).toBeLessThanOrEqual(3));
  });
  it("combina ganho de massa e emagrecimento quando ambos são escolhidos", () => {
    const catalogo: Exercicio[] = [
      ...pernas,
      { id: "supino", nome: "Supino", grupo: "peito", tipo: "maquina", regiao_trabalhada: "", contraindicado_para: [] },
      { id: "esteira", nome: "Esteira", grupo: "cardio", tipo: "cardio", regiao_trabalhada: "", contraindicado_para: [] },
    ];
    const t = gerarTreino({ ...respostasVazias(), tempoTreino: "3 a 12 meses", frequencia: "3", objetivos: ["Ganhar massa muscular", "Emagrecer"], condicoes: ["Nenhuma"] }, catalogo);
    expect(t.objetivo).toBe("Ganhar massa muscular + Emagrecer");
    const dia = t.dias[0];
    if (!dia) throw new Error("Primeiro dia ausente");
    expect(dia.itens.find((i) => i.nome === "Supino")?.series).toBe("4");
    expect(dia.itens.find((i) => i.nome === "Esteira (final do treino)")?.repeticoes).toBe("20 min");
    expect(dia.itens.find((i) => i.nome === "Supino")?.descanso).toBe("30 a 45s");
  });
  it("iniciante não recebe exercícios avançados", () => {
    const ids = escolherInferior(pernas, 6, "Iniciante", new Set(), []).map((e) => e.id);
    expect(ids).not.toContain("bulgaro");
    expect(ids).not.toContain("agachamento-livre");
  });
  it("lesão no joelho começa pela cadeia posterior e evita exercícios contraindicados", () => {
    const seguros = pernas.filter((e) => !e.contraindicado_para.includes("joelho"));
    const ids = escolherInferior(seguros, 3, "Intermediário", new Set(), ["Joelho"]).map((e) => e.id);
    expect(ids[0]).toBe("cadeira-flexora");
    expect(ids).not.toContain("leg-press");
  });
});
