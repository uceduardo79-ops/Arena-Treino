ALTER TABLE public.exercicios ADD COLUMN padrao text, ADD COLUMN nivel_min int NOT NULL DEFAULT 0;

UPDATE public.exercicios SET padrao='joelho', nivel_min=0 WHERE id IN ('leg-press','cadeira-extensora');
UPDATE public.exercicios SET padrao='joelho', nivel_min=1 WHERE id='agachamento-smith';
UPDATE public.exercicios SET padrao='joelho', nivel_min=2 WHERE id='agachamento-livre';
UPDATE public.exercicios SET padrao='quadril', nivel_min=0 WHERE id='cadeira-flexora';
UPDATE public.exercicios SET padrao='quadril', nivel_min=3 WHERE id='levantamento-terra';
UPDATE public.exercicios SET padrao='gluteo', nivel_min=0 WHERE id IN ('cadeira-abdutora','elevacao-pelvica');
UPDATE public.exercicios SET padrao='unilateral', nivel_min=2 WHERE id='afundo';
UPDATE public.exercicios SET padrao='panturrilha', nivel_min=0 WHERE id='panturrilha-sentado';

INSERT INTO public.exercicios (id, nome, grupo, tipo, regiao_trabalhada, contraindicado_para, padrao, nivel_min) VALUES
('sentar-levantar','Sentar e levantar do banco','pernas','livre','Quadríceps e glúteos','{}','joelho',0),
('leg-press-parcial','Leg press com amplitude parcial (sem dor)','pernas','maquina','Quadríceps e glúteos','{}','joelho',0),
('agachamento-goblet','Agachamento goblet até o banco','pernas','livre','Quadríceps e glúteos','{joelho,lombar}','joelho',1),
('hack-machine','Agachamento no hack','pernas','maquina','Quadríceps','{joelho}','joelho',2),
('mesa-flexora','Mesa flexora','pernas','maquina','Posterior de coxa','{lombar}','quadril',1),
('stiff-halteres','Stiff com halteres','pernas','livre','Posterior e glúteos','{lombar}','quadril',2),
('ponte-gluteo','Ponte de glúteo no solo','pernas','livre','Glúteos e posterior','{}','gluteo',0),
('coice-polia','Coice na polia (glúteo)','pernas','maquina','Glúteo máximo','{lombar}','gluteo',1),
('abducao-elastico','Abdução deitado de lado','pernas','livre','Glúteo médio','{}','gluteo',0),
('step-up-baixo','Subida no banco baixo','pernas','livre','Quadríceps e glúteos','{joelho,tornozelo}','unilateral',1),
('bulgaro','Agachamento búlgaro','pernas','livre','Quadríceps e glúteos','{joelho,quadril,tornozelo}','unilateral',3),
('panturrilha-pe','Panturrilha em pé na máquina','pernas','maquina','Panturrilhas','{tornozelo,lombar}','panturrilha',1),
('prancha-lateral','Prancha lateral','core','livre','Oblíquos e estabilidade lombar','{ombro}',NULL,0);