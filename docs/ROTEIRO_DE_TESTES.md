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

Há três desafios iniciais:

- JavaScript: `console.log`
- Python: `print`
- C++: `cout`

Para cada desafio:

1. Selecione uma alternativa incorreta e envie. A missão deve continuar disponível.
2. Selecione a alternativa correta e envie.
3. Confira a confirmação e o acréscimo de 50 XP.
4. Atualize a página e confira se a conclusão permanece.
5. Tente enviar novamente. O desafio não deve conceder XP duplicado.

**Resultado esperado:** cada desafio correto é registrado uma única vez na conta. Os três desafios somam até 150 XP.

## Fase 3 — Editor e entrada padrão

1. Abra Editor.
2. Alterne entre JavaScript, Python e C++ e confira se cada código fica preservado.
3. Edite o código e use Restaurar para voltar ao modelo inicial da linguagem.
4. Use Ver dica e Verificar estrutura.
5. Digite valores no campo Entrada padrão (stdin).
6. Confira se a interface aceita até 4.000 caracteres.

**Limitação atual:** o botão Executar chama o gateway autenticado, mas a execução real ainda depende de conectar o serviço isolado. Enquanto isso não for feito, a resposta esperada é uma mensagem clara de executor indisponível (HTTP 503). Não considere execução aprovada nesta fase.

## Fase 4 — Executor isolado

Esta fase só começa depois que uma instância própria do executor estiver preparada e protegida. Siga o guia [EXECUTOR_LOCAL.md](EXECUTOR_LOCAL.md) e os avisos em [supabase/README.md](../supabase/README.md).

Casos de teste necessários antes de liberar execução:

- JavaScript com saída simples e leitura de stdin.
- Python com saída simples e leitura de stdin.
- C++ com compilação e saída simples.
- Erro de sintaxe/compilação.
- Programa sem saída.
- Limite de tempo e memória.
- Limite de requisições por usuário.
- Tentativa sem sessão autenticada.

**Não exponha o executor local à internet.** A instância local e a Edge Function hospedada são ambientes separados; a nuvem não alcança o endereço localhost do seu computador.

## Fase 5 — Conteúdo e progressão

Ainda não liberada. Depende da implementação de aulas completas, avaliação de código e regras de desbloqueio dos mundos.

## Fase 6 — Projetos e multiplayer

Ainda não liberada. Portfólio, projetos colaborativos, equipes, rankings e partidas multiplayer continuam planejados.

## Registro de resultado

Ao testar, anote para cada item:

- **Passou:** comportamento igual ao resultado esperado.
- **Falhou:** comportamento diferente; registre o que aconteceu e a tela.
- **Bloqueado:** depende de uma etapa anterior ainda não concluída.

Envie o número da fase e o que aconteceu. Corrigiremos os problemas antes de avançar.
