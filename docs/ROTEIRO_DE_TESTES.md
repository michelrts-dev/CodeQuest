# Roteiro de testes da versão Alpha

Aplicação: https://michelrts-dev.github.io/CodeQuest/

Este roteiro separa funcionalidades testáveis das que ainda dependem de infraestrutura. Não marque uma etapa como aprovada apenas porque a página abriu.

## Fase 0 — Conta e acesso

1. Abra a aplicação.
2. Crie uma conta com um e-mail ao qual você tenha acesso.
3. Confirme o endereço pelo link recebido.
4. Entre com a conta.
5. Abra Configurações, altere o nome de exibição e salve.
6. Atualize a página e confirme se o nome continua salvo.
7. Saia e entre novamente.

**Resultado esperado:** o acesso funciona e o nome do perfil permanece salvo na conta.

## Fase 1 — Primeiro mundo e navegação

1. Na Visão geral, abra o Núcleo da Programação.
2. Clique em **Começar missões**.
3. Volte ao mundo e clique em **Abrir editor**.
4. Navegue entre Visão geral, Mundos, Missões e Editor.
5. Confira o menu em uma janela estreita ou no celular.

**Resultado esperado:** os dois atalhos do primeiro mundo abrem as telas corretas; os outros mundos aparecem como bloqueados ou em preparação.

## Fase 2 — Missões e XP

Há seis desafios iniciais: 
- JavaScript: `console.log`
- Python: `print`
- C++: `cout`
- JavaScript: `let` para declarar uma variável reatribuível
- Python: `pontos = 10` para atribuir um valor
- C++: `int` para representar números inteiros

Para cada desafio:
1. Selecione uma alternativa incorreta e envie. A missão deve continuar disponível.
2. Selecione a alternativa correta e envie.
3. Confira a confirmação e o acréscimo de 50 XP.
4. Atualize a página e confira se a conclusão permanece.
5. Tente enviar novamente. O desafio não deve conceder XP duplicado.

**Resultado esperado:** cada desafio correto é registrado uma única vez na conta. Os seis desafios somam até 300 XP.

## Fase 3 — Editor e entrada padrão

1. Abra Editor.
2. Alterne entre JavaScript, Python e C++ e confira se cada código fica preservado.
3. Edite o código e use Restaurar para voltar ao modelo inicial da linguagem.
4. Use Ver dica e Verificar estrutura. Para este exercício, qualquer texto é válido: a verificação deve conferir apenas o uso de `console.log()`, `print()` ou a estrutura básica C++ solicitada, sem exigir uma frase específica.
5. Digite valores no campo Entrada padrão (stdin).
6. Confira se a interface aceita até 4.000 caracteres.

**Resultado esperado:** o editor preserva os códigos separados por linguagem e permite editar a entrada padrão.

## Fase 4 — Execução em nuvem

A execução passa pelo Supabase e por um serviço externo de sandbox. Não é necessário instalar nada no computador. Consulte [EXECUTOR_LOCAL.md](EXECUTOR_LOCAL.md) para entender o fluxo em nuvem e seus limites.

Teste:
1. JavaScript com saída simples.
2. Python com saída simples.
3. C++ com compilação e saída simples.
4. Programa que leia um valor de stdin.
5. Erro de sintaxe/compilação.
6. Programa sem saída.
7. Limite de tempo e memória.
8. Limite de requisições por usuário.
9. Tentativa sem sessão autenticada.

**Resultado esperado:** os programas válidos exibem a saída; erros são apresentados no console; requisições sem sessão são recusadas. A instância pública pode estar indisponível ou em fila, então registre falhas temporárias separadamente de erros do código.

## Fase 5 — Conteúdo e progressão

A primeira trilha possui seis missões de fundamentos: saída de texto e variáveis em JavaScript, Python e C++.  As respostas corretas são registradas por conta, concedem 50 XP cada e não podem ser contabilizadas duas vezes. O primeiro mundo só fica completo após os seis desafios. O nível é calculado a cada 100 XP.

Ainda faltam aulas completas, avaliação automática de código por missão, conquistas e desbloqueio progressivo dos oito mundos. Esses itens não devem ser considerados concluídos.

## Fase 6 — Projetos e multiplayer

**Projetos pessoais (primeira versão):**
1. Abra Projetos e crie um projeto.
2. Escolha JavaScript, Python ou C++.
3. Edite o nome e o código e salve.
4. Atualize a página e abra o projeto novamente.
5. Exclua um projeto de teste.
6. Confirme que outra conta não consegue visualizar seus projetos.

**Resultado esperado:** projetos ficam salvos no Supabase, vinculados ao usuário autenticado e protegidos por RLS. Limite de 20.000 caracteres por código.

Equipes, colaboração em tempo real, rankings e partidas multiplayer continuam planejados.

## Registro de resultado

Ao testar, anote para cada item:
- **Passou:** comportamento igual ao resultado esperado.
- **Falhou:** comportamento diferente; registre o que aconteceu e a tela.
- **Bloqueado:** depende de uma etapa anterior ainda não concluída.

Envie o número da fase e o que aconteceu. Corrigiremos os problemas antes de avançar.
