import { useEffect, useState } from "react";
import { CheckCircle2, Code2, LockKeyhole, Send, Zap } from "lucide-react";
import { supabase } from "../lib/supabase";

type Challenge = {
  id: string;
  language: string;
  title: string;
  prompt: string;
  options: { label: string; value: string }[];
  explanation: string;
};

type CompletionResult = {
  success: boolean;
  reason?: string;
  already_completed?: boolean;
  xp_awarded?: number;
  total_xp?: number;
};

const challenges: Challenge[] = [
  {
    id: "js-console-01",
    language: "JAVASCRIPT",
    title: "Sua primeira saída",
    prompt: "Qual comando JavaScript é usado para escrever uma mensagem no console?",
    options: [
      { label: "console.log", value: "console.log" },
      { label: "print", value: "print" },
      { label: "echo", value: "echo" },
    ],
    explanation: "console.log() exibe informações no console do navegador ou do ambiente JavaScript.",
  },
  {
    id: "py-print-01",
    language: "PYTHON",
    title: "Exibindo uma mensagem",
    prompt: "Qual função do Python exibe um texto na saída?",
    options: [
      { label: "show()", value: "show" },
      { label: "print()", value: "print" },
      { label: "console.log()", value: "console.log" },
    ],
    explanation: "A função print() envia o conteúdo para a saída padrão do programa.",
  },
  {
    id: "cpp-output-01",
    language: "C++",
    title: "Saída no terminal",
    prompt: "Qual objeto é usado com o operador << para enviar texto à saída padrão em C++?",
    options: [
      { label: "cin", value: "cin" },
      { label: "cout", value: "cout" },
      { label: "printf", value: "printf" },
    ],
    explanation: "std::cout é o fluxo de saída padrão da biblioteca iostream.",
  },
  {
    id: "js-variable-01",
    language: "JAVASCRIPT",
    title: "Variáveis que mudam",
    prompt: "Qual palavra-chave declara uma variável que pode receber outro valor depois?",
    options: [
      { label: "const", value: "const" },
      { label: "let", value: "let" },
      { label: "return", value: "return" },
    ],
    explanation: "let declara uma variável cujo valor pode ser reatribuído.",
  },
  {
    id: "py-variable-01",
    language: "PYTHON",
    title: "Guardando um valor",
    prompt: "Qual é a forma correta de atribuir o número 10 à variável pontos em Python?",
    options: [
      { label: "let pontos = 10", value: "let pontos = 10" },
      { label: "pontos == 10", value: "pontos == 10" },
      { label: "pontos = 10", value: "pontos = 10" },
    ],
    explanation: "Em Python, o operador = atribui o valor à variável. Não é necessário declarar o tipo antes.",
  },
  {
    id: "cpp-variable-01",
    language: "C++",
    title: "Tipo inteiro",
    prompt: "Qual tipo básico do C++ representa números inteiros?",
    options: [
      { label: "int", value: "int" },
      { label: "string", value: "string" },
      { label: "bool", value: "bool" },
    ],
    explanation: "int é um tipo inteiro usado para representar números sem parte decimal.",
  },
];

export default function MissionsPage({
  userId,
  totalXp,
  onXpChange,
}: {
  userId: string;
  totalXp: number;
  onXpChange: (xp: number) => void;
}) {
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { text: string; success: boolean }>>({});

  useEffect(() => {
    let active = true;
    const loadCompletions = async () => {
      const { data, error } = await supabase
        .from("challenge_completions")
        .select("challenge_id")
        .eq("user_id", userId);
      if (error) {
        console.error("Não foi possível carregar os desafios concluídos:", error);
      } else if (active && data) {
        setCompleted(new Set(data.map((item) => item.challenge_id)));
      }
      if (active) setLoading(false);
    };
    void loadCompletions();
    return () => { active = false; };
  }, [userId]);

  const submitAnswer = async (challenge: Challenge) => {
    const answer = answers[challenge.id];
    if (!answer || completed.has(challenge.id) || submitting) return;

    setSubmitting(challenge.id);
    setFeedback((current) => ({ ...current, [challenge.id]: { text: "", success: false } }));

    try {
      const { data, error } = await supabase.rpc("complete_challenge", {
        p_challenge_id: challenge.id,
        p_answer: answer,
      });

      if (error) throw error;
      if (!data || typeof data !== "object" || !("success" in data)) {
        throw new Error("Resposta inesperada do serviço de missões.");
      }

      const result = data as CompletionResult;
      if (!result.success) {
        setFeedback((current) => ({
          ...current,
          [challenge.id]: { text: "Ainda não é essa resposta. Revise o conteúdo e tente novamente.", success: false },
        }));
        return;
      }

      setCompleted((current) => new Set(current).add(challenge.id));
      if (typeof result.total_xp === "number") onXpChange(result.total_xp);
      setFeedback((current) => ({
        ...current,
        [challenge.id]: {
          text: result.already_completed
            ? "Este desafio já estava concluído na sua conta."
            : `Resposta correta! +${result.xp_awarded ?? 0} XP. ${challenge.explanation}`,
          success: true,
        },
      }));
    } catch (error) {
      console.error("Erro ao enviar resposta da missão:", error);
      setFeedback((current) => ({
        ...current,
        [challenge.id]: { text: "Não foi possível registrar sua resposta. Verifique sua conexão e tente novamente.", success: false },
      }));
    } finally {
      setSubmitting(null);
    }
  };

  const level = Math.floor(totalXp / 100) + 1;
  const progress = totalXp % 100;
  const completedCount = challenges.filter((challenge) => completed.has(challenge.id)).length;

  return (
    <div className="missions-page">
      <div className="page-title-block">
        <div className="eyebrow"><Code2 size={14} /> CENTRAL DE DESAFIOS</div>
        <h1>Missões<span className="title-dot">.</span></h1>
        <p>Resolva desafios curtos para aprender e evoluir de nível.</p>
      </div>

      <section className="progression-panel">
        <div className="progression-top">
          <div><span className="panel-kicker">SUA EXPERIÊNCIA</span><h2>Nível {String(level).padStart(2, "0")}</h2></div>
          <div className="progression-xp"><Zap size={17} /> {totalXp} XP</div>
        </div>
        <div className="progression-track"><span style={{ width: `${progress}%` }} /></div>
        <div className="progression-caption"><span>{progress}/100 XP neste nível</span><span>{100 - progress} XP para o próximo</span></div>
        <div className="progression-count">{completedCount} de {challenges.length} desafios concluídos</div>
      </section>

      <div className="challenge-list">
        {challenges.map((challenge, index) => {
          const isCompleted = completed.has(challenge.id);
          const isSubmitting = submitting === challenge.id;
          const message = feedback[challenge.id];
          return (
            <article className={`challenge-card ${isCompleted ? "challenge-completed" : ""}`} key={challenge.id}>
              <div className="challenge-card-head">
                <span className="challenge-number">DESAFIO {String(index + 1).padStart(2, "0")}</span>
                <span className="challenge-language">{challenge.language}</span>
                {isCompleted && <span className="challenge-done"><CheckCircle2 size={14} /> CONCLUÍDO</span>}
              </div>
              <h2>{challenge.title}</h2>
              <p>{challenge.prompt}</p>
              <div className="challenge-options" role="group" aria-label={`Respostas para ${challenge.title}`}>
                {challenge.options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`challenge-option ${answers[challenge.id] === option.value ? "selected" : ""}`}
                    aria-pressed={answers[challenge.id] === option.value}
                    disabled={isCompleted || isSubmitting}
                    onClick={() => setAnswers((current) => ({ ...current, [challenge.id]: option.value }))}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {message && <p className={message.success ? "challenge-feedback success" : "challenge-feedback error"} role="status">{message.text}</p>}
              <div className="challenge-card-footer">
                <span className="challenge-reward"><Zap size={14} /> +50 XP</span>
                <button
                  className="primary-button"
                  type="button"
                  disabled={!answers[challenge.id] || isCompleted || submitting !== null || loading}
                  onClick={() => void submitAnswer(challenge)}
                >
                  {isCompleted ? <><CheckCircle2 size={15} /> Concluído</> : isSubmitting ? "Verificando..." : <>Enviar resposta <Send size={14} /></>}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {loading && <p className="challenge-loading" role="status"><LockKeyhole size={14} /> Carregando seu progresso...</p>}
    </div>
  );
}
