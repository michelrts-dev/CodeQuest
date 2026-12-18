export type WorldStatus = "available" | "locked" | "completed";

export interface LearningWorld {
  id: number;
  name: string;
  subtitle: string;
  language: string;
  color: string;
  symbol: string;
  progress: number;
  status: WorldStatus;
  lessons: number;
}

export const learningWorlds: LearningWorld[] = [
  { id: 1, name: "Núcleo da Programação", subtitle: "A base de toda jornada", language: "LÓGICA", color: "violet", symbol: "01", progress: 68, status: "available", lessons: 12 },
  { id: 2, name: "Estrutura Web", subtitle: "Construa a estrutura da web", language: "HTML", color: "orange", symbol: "HTML", progress: 0, status: "locked", lessons: 10 },
  { id: 3, name: "Laboratório Visual", subtitle: "Dê vida às suas interfaces", language: "CSS", color: "blue", symbol: "CSS", progress: 0, status: "locked", lessons: 10 },
  { id: 4, name: "Metrópole Dinâmica", subtitle: "Programe experiências interativas", language: "JS", color: "yellow", symbol: "JS", progress: 0, status: "locked", lessons: 14 },
  { id: 5, name: "Vale da Automação", subtitle: "Automatize ideias e processos", language: "PYTHON", color: "cyan", symbol: "Py", progress: 0, status: "locked", lessons: 14 },
  { id: 6, name: "Forja de Sistemas", subtitle: "Explore o poder do C++", language: "C++", color: "pink", symbol: "C++", progress: 0, status: "locked", lessons: 16 },
  { id: 7, name: "Nexo Digital", subtitle: "Conecte diferentes tecnologias", language: "INTEGRAÇÃO", color: "green", symbol: "07", progress: 0, status: "locked", lessons: 8 },
  { id: 8, name: "Distrito Profissional", subtitle: "Resolva desafios do mundo real", language: "CARREIRA", color: "gold", symbol: "08", progress: 0, status: "locked", lessons: 10 },
];