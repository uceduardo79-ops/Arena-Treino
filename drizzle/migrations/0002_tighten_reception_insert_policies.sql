CREATE OR REPLACE FUNCTION public.aluno_recente(_aluno_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.alunos WHERE id = _aluno_id AND consentimento_lgpd AND created_at > now() - interval '15 minutes')
$$;
REVOKE ALL ON FUNCTION public.aluno_recente(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.aluno_recente(uuid) TO anon, authenticated;

DROP POLICY IF EXISTS "Site pode enviar respostas" ON public.respostas_questionario;
CREATE POLICY "Site pode enviar respostas" ON public.respostas_questionario FOR INSERT TO anon, authenticated
WITH CHECK (public.aluno_recente(aluno_id) AND NOT EXISTS (SELECT 1 FROM public.respostas_questionario r WHERE r.aluno_id = respostas_questionario.aluno_id));

DROP POLICY IF EXISTS "Site pode salvar treinos" ON public.treinos_provisorios;
CREATE POLICY "Site pode salvar treinos" ON public.treinos_provisorios FOR INSERT TO anon, authenticated
WITH CHECK (public.aluno_recente(aluno_id) AND jsonb_typeof(treino) = 'array' AND NOT EXISTS (SELECT 1 FROM public.treinos_provisorios t WHERE t.aluno_id = treinos_provisorios.aluno_id));