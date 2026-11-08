import { createFileRoute, Link } from "@tanstack/react-router";
import logo from "@/assets/arena-logo.png";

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
  ["Quais dados coletamos", "Nome, idade, sexo, peso, altura, WhatsApp e informações sobre experiência de treino, objetivo, lesões, limitações de movimento, condições de saúde e dores relatadas."],
  ["Para que usamos", "Exclusivamente para montar seu treino provisório, enviá-lo pelo WhatsApp e permitir que o professor da Arena Fitness prepare seu treino definitivo com segurança."],
  ["Base legal", "Dados de saúde são dados sensíveis (art. 11 da LGPD). Só os tratamos com o seu consentimento, dado por você no questionário."],
  ["Quem tem acesso", "Somente a equipe da Arena Fitness. Os dados não ficam visíveis no celular da recepção depois do atendimento e não são vendidos nem compartilhados para publicidade."],
  ["Envio pelo WhatsApp", "Para enviar o treino, seu número e o PDF são transmitidos ao serviço oficial de mensagens do WhatsApp."],
  ["Seus direitos", "Você pode pedir acesso, correção ou exclusão dos seus dados, ou revogar o consentimento a qualquer momento, falando com a recepção da academia."],
  ["Retenção", "Mantemos os dados enquanto você for aluno ou pelo prazo necessário para cumprir obrigações legais."],
];

function Privacidade() {
  return (
    <div className="phone-page mx-auto max-w-md">
      <img src={logo} alt="Arena Fitness" className="h-10 w-auto" />
      <h1 className="font-display mt-6 text-4xl">Política de privacidade</h1>
      <p className="mt-2 text-sm text-muted-foreground">Lei Geral de Proteção de Dados (Lei 13.709/2018)</p>
      <div className="mt-6 space-y-3">
        {secoes.map(([t, d]) => (
          <section key={t} className="card-dark p-4">
            <h2 className="font-semibold text-primary">{t}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
          </section>
        ))}
      </div>
      <Link to="/" className="btn-primary mt-8">Voltar ao início</Link>
    </div>
  );
}
