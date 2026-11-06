import { describe, expect, it } from "vitest";
import { calcularNivel, exerciciosSeguros, gerarTreino, respostasVazias, whatsappValido, type Exercicio } from "@/lib/treino";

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
  it("WhatsApp com DDD", () => {
    expect(whatsappValido("(11) 91234-5678")).toBe(true);
    expect(whatsappValido("91234-5678")).toBe(false);
  });
});
