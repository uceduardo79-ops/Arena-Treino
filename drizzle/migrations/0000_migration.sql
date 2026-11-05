CREATE TABLE public.alunos (
  id uuid PRIMARY KEY,
  nome text NOT NULL,
  idade int NOT NULL,
  sexo text NOT NULL,
  peso numeric NOT NULL,
  altura numeric NOT NULL,
  whatsapp text NOT NULL,
  nivel text NOT NULL,
  prioridade boolean NOT NULL DEFAULT false,
  consentimento_lgpd boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.respostas_questionario (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id uuid NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  tempo_treino text NOT NULL,
  frequencia text NOT NULL,
  objetivo text NOT NULL,
  tem_lesao boolean NOT NULL DEFAULT false,
  regioes_lesao text[] NOT NULL DEFAULT '{}',
  lesao_outra text,
  tem_deficiencia boolean NOT NULL DEFAULT false,
  deficiencia_descricao text,
  condicoes_saude text[] NOT NULL DEFAULT '{}',
  condicao_outra text,
  dor_movimento text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.exercicios (
  id text PRIMARY KEY,
  nome text NOT NULL,
  grupo text NOT NULL,
  tipo text NOT NULL,
  regiao_trabalhada text NOT NULL,
  contraindicado_para text[] NOT NULL DEFAULT '{}'
);
CREATE TABLE public.treinos_provisorios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id uuid NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  nivel text NOT NULL,
  objetivo text NOT NULL,
  modo_conservador boolean NOT NULL DEFAULT false,
  treino jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.alunos, public.respostas_questionario, public.treinos_provisorios TO anon, authenticated;
GRANT SELECT ON public.exercicios TO anon, authenticated;
GRANT ALL ON public.alunos, public.respostas_questionario, public.treinos_provisorios, public.exercicios TO service_role;

ALTER TABLE public.alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.respostas_questionario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.treinos_provisorios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Site pode cadastrar alunos" ON public.alunos FOR INSERT TO anon, authenticated WITH CHECK (consentimento_lgpd = true);
CREATE POLICY "Site pode enviar respostas" ON public.respostas_questionario FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Site pode salvar treinos" ON public.treinos_provisorios FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Exercicios sao publicos" ON public.exercicios FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.exercicios (id, nome, grupo, tipo, regiao_trabalhada, contraindicado_para) VALUES
('leg-press','Leg press 45°','pernas','maquina','Quadríceps e glúteos','{joelho,quadril}'),
('cadeira-extensora','Cadeira extensora','pernas','maquina','Quadríceps','{joelho}'),
('cadeira-flexora','Cadeira flexora','pernas','maquina','Posterior de coxa','{}'),
('agachamento-livre','Agachamento livre','pernas','livre','Quadríceps e glúteos','{joelho,lombar,quadril,tornozelo}'),
('agachamento-smith','Agachamento no Smith (amplitude parcial)','pernas','maquina','Quadríceps e glúteos','{joelho,lombar}'),
('cadeira-abdutora','Cadeira abdutora','pernas','maquina','Glúteo médio','{}'),
('elevacao-pelvica','Elevação pélvica na máquina','pernas','maquina','Glúteos','{}'),
('panturrilha-sentado','Panturrilha sentado','pernas','maquina','Panturrilhas','{tornozelo}'),
('levantamento-terra','Levantamento terra','pernas','livre','Posterior e lombar','{lombar,joelho,quadril,punho}'),
('afundo','Afundo com halteres','pernas','livre','Quadríceps e glúteos','{joelho,quadril,tornozelo}'),
('supino-maquina','Supino na máquina','peito','maquina','Peitoral','{ombro}'),
('supino-reto','Supino reto com barra','peito','livre','Peitoral','{ombro,punho}'),
('crucifixo-maquina','Peck deck (voador)','peito','maquina','Peitoral','{}'),
('supino-inclinado-halter','Supino inclinado com halteres','peito','livre','Peitoral superior','{ombro,punho}'),
('crossover','Crossover na polia','peito','maquina','Peitoral','{}'),
('puxada-frente','Puxada frente na polia','costas','maquina','Dorsais','{ombro}'),
('remada-maquina','Remada sentada na máquina (com apoio)','costas','maquina','Dorsais e romboides','{}'),
('remada-curvada','Remada curvada com barra','costas','livre','Dorsais','{lombar}'),
('remada-unilateral','Remada unilateral com apoio no banco','costas','livre','Dorsais','{punho}'),
('pulldown-triangulo','Puxada com triângulo','costas','maquina','Dorsais','{}'),
('desenvolvimento-maquina','Desenvolvimento na máquina','ombros','maquina','Deltoides','{ombro,cervical}'),
('elevacao-lateral','Elevação lateral com halteres','ombros','livre','Deltoide lateral','{ombro}'),
('elevacao-lateral-polia','Elevação lateral na polia (leve)','ombros','maquina','Deltoide lateral','{}'),
('crucifixo-inverso','Crucifixo inverso na máquina','ombros','maquina','Deltoide posterior','{}'),
('rosca-direta','Rosca direta com barra','bracos','livre','Bíceps','{punho}'),
('rosca-polia','Rosca na polia','bracos','maquina','Bíceps','{}'),
('rosca-martelo','Rosca martelo','bracos','livre','Bíceps e antebraço','{}'),
('triceps-polia','Tríceps na polia','bracos','maquina','Tríceps','{}'),
('triceps-frances','Tríceps francês','bracos','livre','Tríceps','{ombro,cervical}'),
('prancha','Prancha isométrica','core','livre','Abdômen','{ombro}'),
('abdominal-maquina','Abdominal na máquina','core','maquina','Abdômen','{cervical,lombar}'),
('dead-bug','Dead bug','core','livre','Abdômen e estabilidade lombar','{}'),
('perdigueiro','Perdigueiro (bird dog)','core','livre','Estabilidade de tronco','{punho}'),
('esteira-caminhada','Caminhada na esteira','cardio','cardio','Cardiorrespiratório','{}'),
('bike','Bicicleta ergométrica','cardio','cardio','Cardiorrespiratório','{}'),
('eliptico','Elíptico','cardio','cardio','Cardiorrespiratório','{}'),
('polichinelo','Polichinelo','cardio','livre','Cardiorrespiratório (salto)','{joelho,tornozelo}'),
('mob-quadril','Mobilidade de quadril (90/90)','mobilidade','mobilidade','Quadril','{}'),
('mob-ombro','Mobilidade de ombro com bastão','mobilidade','mobilidade','Ombros','{}'),
('mob-coluna','Gato-camelo','mobilidade','mobilidade','Coluna','{}'),
('alongamento-geral','Alongamento geral','mobilidade','mobilidade','Corpo todo','{}');