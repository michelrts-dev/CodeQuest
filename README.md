# CodeQuest

> Aprenda programação explorando mundos, resolvendo desafios e construindo projetos.

CodeQuest é uma plataforma educacional gamificada para ensinar lógica de programação e desenvolvimento de software. O projeto terá versão web e aplicativo para Windows.

## Visão do produto

- Mundos educacionais separados por tecnologia.
- Editor de código integrado com aulas, dicas, testes e console.
- Progressão por XP, domínio prático, carreira fictícia e portfólio.
- Projetos individuais e colaborativos.
- Experiências multiplayer cooperativas e competitivas.
- Interface futurista inspirada em RPGs e simuladores tecnológicos.

## Trilha de aprendizagem

1. Núcleo da Programação: lógica, algoritmos e fundamentos.
2. HTML: estrutura de páginas.
3. CSS: estilos e layouts.
4. JavaScript: programação para a web.
5. Python: programação geral e automação.
6. C++: fundamentos e programação compilada.
7. Integração: combinar tecnologias em projetos.
8. Desafios Profissionais: aplicar conhecimentos em cenários práticos.

## Tecnologias planejadas

- Frontend: React, TypeScript e Vite.
- Estilização: CSS.
- Backend e banco de dados: Supabase e PostgreSQL.
- Aplicativo Windows: Tauri.
- Editor: Monaco Editor (etapa futura).
- Testes: Vitest e Playwright (etapas futuras).

## Desenvolvimento

O desenvolvimento será incremental. A fundação atual contém apenas a estrutura inicial e a interface de apresentação; autenticação, persistência, execução segura de código e multiplayer serão implementados em etapas próprias.

### Requisitos

- Node.js LTS
- npm

### Executar localmente

```bash
npm install
npm run dev
```

### Verificar build

```bash
npm run build
```

## Estrutura

```
src/
  components/
  data/
  App.tsx
  main.tsx
  styles.css
```

## Status

**Etapa 1 - Fundação:** em desenvolvimento.

## Publicação web

A versão web é compilada com Vite e publicada no GitHub Pages pelo workflow `Deploy CodeQuest to GitHub Pages`.
