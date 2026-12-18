# CodeQuest

> Aprenda programação explorando mundos, resolvendo desafios e construindo projetos.

CodeQuest é uma plataforma educacional gamificada para ensinar lógica de programação e desenvolvimento de software. A versão web está em fase alpha.

## O que já funciona

- Cadastro, confirmação de e-mail, login, recuperação e atualização de senha via Supabase Auth.
- Perfil com nome de exibição salvo na conta.
- Primeiro mundo disponível para testes.
- Três desafios introdutórios de múltipla escolha para JavaScript, Python e C++.
- Registro de conclusão e XP no Supabase, com proteção contra recompensa duplicada.
- Editor Monaco com seleção de linguagem, modelos iniciais, dicas, verificação estrutural, console e entrada padrão (stdin).
- Publicação web automática pelo GitHub Actions.

## O que ainda está em desenvolvimento

- Executor isolado de código: o gateway está implantado, mas ainda depende de uma instância Piston própria e protegida.
- Execução real de JavaScript, Python e C++.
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

O roteiro de testes está em [docs/ROTEIRO_DE_TESTES.md](docs/ROTEIRO_DE_TESTES.md). Ele separa o que já pode ser testado do que depende do executor externo.

## Executar localmente

Requisitos: Node.js 22 ou superior e npm.

```bash
npm install
npm run dev
```

Para verificar o build:

```bash
npm run build
```

## Executor local

O gateway de execução não executa código no navegador nem no banco. A configuração do executor e os limites de segurança estão descritos em [docs/EXECUTOR_LOCAL.md](docs/EXECUTOR_LOCAL.md) e [supabase/README.md](supabase/README.md).

**Importante:** uma instância Piston local no computador não pode ser chamada pela Edge Function hospedada na nuvem. Não exponha o serviço local à internet nem coloque chaves privadas no frontend.

## Tecnologias

- React, TypeScript e Vite.
- Monaco Editor.
- Supabase Auth, PostgreSQL e Edge Functions.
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

**Alpha 0.1:** autenticação, perfil, primeiros desafios e interface do editor disponíveis para testes. Execução real de código ainda bloqueada pela infraestrutura do executor.
