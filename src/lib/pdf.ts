import type { Treino } from "./treino";

async function carregarImagem(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext("2d")!.drawImage(img, 0, 0);
  return { data: c.toDataURL("image/png"), w: img.naturalWidth, h: img.naturalHeight };
}

export async function gerarPdf(treino: Treino, nome: string, logoSrc: string): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, H = 297, M = 14;
  const AMARELO: [number, number, number] = [255, 212, 0];
  const CINZA: [number, number, number] = [179, 179, 179];
  const logo = await carregarImagem(logoSrc);

  const fundo = () => { doc.setFillColor(10, 10, 10); doc.rect(0, 0, W, H, "F"); };
  fundo();
  let y = M;
  const lh = 16, lw = (logo.w / logo.h) * lh;
  doc.addImage(logo.data, "PNG", M, y, lw, lh);
  doc.setFont("helvetica", "bold"); doc.setFontSize(20);
  doc.setTextColor(255, 255, 255); doc.text("ARENA", M + lw + 5, y + 11);
  doc.setTextColor(...AMARELO); doc.text("FITNESS", M + lw + 5 + doc.getTextWidth("ARENA "), y + 11);
  y += lh + 8;
  doc.setDrawColor(...AMARELO); doc.setLineWidth(0.6); doc.line(M, y, W - M, y); y += 9;

  doc.setTextColor(255, 255, 255); doc.setFontSize(15); doc.text(`Treino provisório — ${nome}`, M, y); y += 7;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(...CINZA);
  doc.text(`Nível: ${treino.nivel}   •   Objetivo: ${treino.objetivo}${treino.conservador ? "   •   Modo conservador" : ""}`, M, y); y += 9;

  const garantir = (h: number) => { if (y + h > H - 22) { doc.addPage(); fundo(); y = M; } };

  for (const d of treino.dias) {
    garantir(22);
    doc.setFillColor(28, 28, 28); doc.roundedRect(M, y, W - 2 * M, 9, 2, 2, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(...AMARELO);
    doc.text(`DIA ${d.dia}`, M + 3, y + 6);
    doc.setTextColor(255, 255, 255); doc.text(d.titulo, M + 20, y + 6);
    y += 14;
    doc.setFontSize(8); doc.setTextColor(...CINZA);
    doc.text("EXERCÍCIO", M + 2, y); doc.text("SÉRIES", 130, y); doc.text("REPETIÇÕES", 148, y); doc.text("DESCANSO", 176, y);
    y += 5;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    for (const it of d.itens) {
      garantir(7);
      doc.setTextColor(255, 255, 255);
      doc.text(doc.splitTextToSize(it.nome, 112)[0], M + 2, y);
      doc.text(it.series, 133, y); doc.text(it.repeticoes, 148, y); doc.text(it.descanso, 176, y);
      y += 6;
    }
    if (d.observacao) {
      doc.setFontSize(8.5); doc.setTextColor(...AMARELO);
      const lines = doc.splitTextToSize(d.observacao, W - 2 * M - 4);
      garantir(lines.length * 4); doc.text(lines, M + 2, y); y += lines.length * 4;
    }
    y += 5;
  }

  garantir(20);
  doc.setDrawColor(...AMARELO); doc.line(M, y, W - M, y); y += 6;
  doc.setFontSize(9); doc.setTextColor(...CINZA);
  const avisos = doc.splitTextToSize(
    "Treino provisório. O professor montará o treino definitivo no app. Procure liberação médica se tiver condição de saúde ou dor. Este treino não substitui avaliação profissional.",
    W - 2 * M,
  );
  doc.text(avisos, M, y);
  return doc.output("blob");
}

export function blobParaBase64(blob: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1] ?? "");
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
}

export function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
