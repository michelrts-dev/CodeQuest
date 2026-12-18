# CodeQuest

> Aprenda programação explorando mundos, resolvendo desafios e construindo projetos.

CodeQuest é uma plataforma educacional gamificada para ensinar lógica de programação e desenvolvimento de software. A versão web está em fase alpha.

## O que já funciona

- Cadastro, confirmação de e-mail, login, recuperação e atualização de senha via Supabase Auth.
- Perfil com nome de exibição salvo na conta.
- Primeiro mundo disponível para testes.
- Seis desafios introdutórios de múltipla escolha para JavaScript, Python e C++, incluindo variáveis e saída de texto.
- Registro de conclusão e XP no Supabase, com proteção contra recompensa duplicada.
- Editor Monaco com seleção de linguagem, modelos iniciais, dicas, verificação estrutural, console e entrada padrão (stdin).
- Gateway de execução em nuvem com autenticação, limite de uso e encaminhamento para Judge0.
- Publicação web automática pelo GitHub Actions.

## O que ainda está em desenvolvimento

- Validação completa da execução real nas três linguagens e testes de carga/segurança.
- Aulas completas e desbloqueio progressivo dos oito mundos.
- Avaliação automática de exercícios de código.
- Portfólio, projetos colaborativos e multiplayer.
- Aplicativo Windows com Tauri.

## Trilha planejada

1. Núcleo da Programação: lógica, algoritmos e fundamentos.
2. HTML: estrutura de páginas.
3. CSS: estilos e layouts.
4. JavaScript: programação para a web.
5. Python: programação geral e automação.
6. C++: fundamentos e programação compilada.
7. Integração: combinar tecnologias em projetos.
8. Desafios Profissionais: aplicar conhecimentos em cenários práticos.

## Testar a versão web

Acesse: https://michelrts-dev.github.io/CodeQuest/

O roteiro de testes está em [docs/ROTEIRO_DE_TESTES.md](docs/ROTEIRO_DE_TESTES.md). O conceito do mentor está em [docs/game-design/mestre-byte.md](docs/game-design/mestre-byte.md). Ele separa o que já pode ser testado do que depende de validação do serviço externo.

## Sem instalação local

O site é hospedado no GitHub Pages. Cadastro, perfil e execução de código são processados por serviços hospedados. Você não precisa instalar Docker, Node.js ou compiladores para testar a versão publicada.

## Execução de código

O gateway do Supabase valida a sessão e limita as execuções antes de encaminhar o código ao Judge0. A configuração e os limites estão descritos em [docs/EXECUTOR_LOCAL.md](docs/EXECUTOR_LOCAL.md).

**Atenção:** o código enviado pelo editor é encaminhado a um serviço externo para execução. Não coloque senhas, tokens, dados pessoais ou código privado no editor. A instância pública é compartilhada e não oferece garantia de disponibilidade para produção.

## Tecnologias

- React, TypeScript e Vite.
- Monaco Editor.
- Supabase Auth, PostgreSQL e Edge Functions.
- Judge0 para execução remota isolada.
- GitHub Pages e GitHub Actions.
- Tauri planejado para o aplicativo Windows.

## Estrutura

```
src/
  components/
  data/
  lib/
  App.tsx
  main.tsx
  styles.css
supabase/
  functions/
  migrations/
docs/
```

## Estado do projeto

**Alpha 0.3:** autenticação, perfil, seis desafios iniciais, editor, projetos e gateway de execução em nuvem disponíveis para validação. A disponibilidade do serviço externo e o comportamento real das três linguagens ainda precisam ser testados na aplicação publicada.
