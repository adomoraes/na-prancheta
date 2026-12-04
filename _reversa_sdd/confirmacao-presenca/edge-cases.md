# Confirmação de Presença, Casos Extremos (Edge Cases)

> Casos de borda, concorrência de vagas e impactos cruzados identificados no código para a unit `confirmacao-presenca` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-CP-01 | Transbordamento ao atingir `limite_confirmados` | Atleta solicita `status = "confirmado"` quando já existem `N >= limite_confirmados` outros atletas confirmados | Backend converte `status_final` para `"lista_espera"`, calcula `ordem_fila_espera = max + 1`, não gera cobrança na vaquinha, e o frontend reverte o estado otimista `"confirmado"` para `"lista_espera"` | `PresencaController.php:46-59, 83`, `App.tsx:287-308`, `ParityTest.php:64-70` | 🟢 CONFIRMADO |
| EC-CP-02 | Desistência tardia (`confirmado` → `ausente`) após geração de vaquinha e com fila de espera ativa | Atleta previamente `confirmado` altera status para `ausente` (`recusado` no front) | Vaga é liberada na contagem, porém **não há promoção automática** do 1º da `lista_espera` e o registro `VaquinhaLancamento` criado anteriormente permanece `pendente` (não é estornado/removido) | `PresencaController.php:69-93` | 🟢 CONFIRMADO |
| EC-CP-03 | Exibição visual de `lista_espera` nos badges do `MatchCardConfirmacao` | `presenca.status === "lista_espera"` retornado pela API | Condicionais ternárias testam apenas `confirmado` e `recusado`, caindo no ramo `else` que renderiza o rótulo âmbar `"DÚVIDA"` / `"Dúvida"` na UI | `MatchCardConfirmacao.tsx:130-142, 247-266` | 🟢 CONFIRMADO |
| EC-CP-04 | Visitante não autenticado (link público de WhatsApp) toca em "Vou" / "Não Vou" / "Dúvida" | `user === null` no contexto `AuthContext` ou chamada direta `POST /presencas` sem Bearer token | No frontend, `handleUpdatePresenca` intercepta antes da mutação otimista e abre `LoginModal`; na API direta, o middleware `auth:sanctum` barra com `401 Unauthorized` | `App.tsx:281-285`, `routes/api.php:69-71`, `RouteAuthProtectionTest.php` | 🟢 CONFIRMADO |
| EC-CP-05 | Reenvio idempotente com ou sem flag disciplinar `chegou_apos_t35` | Atleta já `confirmado` reenvia `status = "confirmado"` | Se `chegou_apos_t35` estiver ausente no body, retorna early-exit idempotente sem `save()`; se `chegou_apos_t35` estiver presente, ignora o early-exit e atualiza `atrasado_prelecao_t35` | `PresencaController.php:35-41, 72-74`, `ParityTest.php:71-76` | 🟢 CONFIRMADO |
| EC-CP-06 | Condição de corrida (*race condition*) na última vaga disponível | Duas requisições `POST /presencas` simultâneas quando `confirmadosCount === limite_confirmados - 1` | Apesar de envolto em `DB::transaction`, o `count()` não aplica `Partida::lockForUpdate()`, permitindo potencial *overbooking* de +1 confirmado sob isolamento `READ COMMITTED` em bancos cliente-servidor | `PresencaController.php:29-59` | 🟢 CONFIRMADO |
| EC-CP-07 | Resolução de identidade do atleta logado sem vínculo `user.atleta` | Usuário autenticado (ex.: `dev-login` ou novo admin) cujo `user.atleta` é `null` | `currentAtletaId` aplica cadeia de fallback: busca por `nome`/`apelido` igual a `user.name`, senão `atletas[4].id` (papel `financeiro`) ou `atletas[0].id`, senão literal `'atl-1'` | `App.tsx:274-278` | 🟢 CONFIRMADO |

---

## Detalhamento Operacional dos Casos Críticos

### EC-CP-01 & EC-CP-02: Ciclo de Vida entre Vagas, Fila de Espera e Vaquinha
- **Ao confirmar dentro do teto:** `VaquinhaLancamento::firstOrCreate(['partida_id' => ..., 'atleta_id' => ...])` garante que mesmo confirmações repetidas (ex.: `confirmado` → `duvida` → `confirmado`) nunca dupliquem a cobrança do atleta na mesma partida 🟢 CONFIRMADO (`PresencaController.php:84-92`).
- **Ao desistir após confirmar:** Como não há exclusão ou cancelamento do lançamento pendente em `vaquinha_lancamentos`, o Tesoureiro continua visualizando o atleta desistente na lista de cobrança até que haja tratamento operacional 🟢 CONFIRMADO.
- **Ao abrir vaga com fila de espera existente:** A promoção de quem está em `lista_espera` depende de nova confirmação manual do atleta excedente, momento em que `ordem_fila_espera` é limpa (`null`) e a cota da vaquinha é criada 🟢 CONFIRMADO (`PresencaController.php:44, 69-70, 83-93`).

### EC-CP-04: Ergonomia Mobile e Proteção de Toque Acidental
- Os três botões de resposta rápida (`Vou`, `Não Vou`, `Dúvida`) aplicam `touch-target min-h-[52px]` com `grid-cols-3 gap-2`, superando o piso ergonômico de `48x48px` (`RN-04` de mobile-first) mesmo em viewports de `360px` 🟢 CONFIRMADO (`MatchCardConfirmacao.tsx:146-182`).

