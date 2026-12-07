<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Project rules

- Workout generation lives in `src/lib/treino.ts` as pure functions, covered by `src/test/treino.test.ts` — keeps safety rules testable.
- Classify primary resistance movements by stable exercise IDs in the pure generator, not catalogue order or muscle group — distinguishes compound work from isolation consistently.
- The browser only INSERTs into alunos/respostas_questionario/treinos_provisorios (client-generated UUIDs, no read-back) and only SELECTs exercicios — health data must never be readable from the reception phone.
- Workout PDFs are generated in the browser (jsPDF) and delivered only as a download — no messaging-channel delivery, so no third-party API tokens are needed.
- Questionnaire state is in-memory only (no localStorage) and is wiped on "Atender próximo aluno" or after 2 min idle — shared device privacy.
- Reception screens use shared phone-page safe-area spacing and Button touch variants — keeps controls usable on small phones without changing workout or data rules.
- All reception views share ArenaHeader and semantic global styling tokens — keeps branding and navigation consistent across the visual flow.
