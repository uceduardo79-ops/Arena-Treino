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
  it("nunca treinei = 3 dias de treino + 2 de caminhada", () => {
    const t = gerarTreino({ ...respostasVazias(), tempoTreino: "Nunca treinei", frequencia: "5 ou mais", condicoes: ["Nenhuma"] }, cat);
    expect(t.dias).toHaveLength(5);
    expect(t.dias.filter((d) => d.titulo === "Caminhada e mobilidade")).toHaveLength(2);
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
    const dia = t.dias.find((d) => d.titulo.includes("Pernas"))!;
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
    const dia = t.dias[0]!;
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
