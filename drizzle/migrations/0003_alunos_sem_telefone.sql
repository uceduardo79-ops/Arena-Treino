ALTER TABLE public.alunos ALTER COLUMN whatsapp DROP NOT NULL;
COMMENT ON COLUMN public.alunos.whatsapp IS 'DEPRECATED: não é mais coletado no questionário; mantido apenas para registros antigos.';