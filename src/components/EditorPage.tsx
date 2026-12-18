import { useState } from "react";
import { executeCode } from "../lib/code-runner";
import Editor from "@monaco-editor/react";
import { BookOpen, Check, ChevronDown, Code2, Eye, EyeOff, Lightbulb, Play, RotateCcw, Terminal } from "lucide-react";

type Language = "javascript" | "python" | "cpp";

type Exercise = {
  id: Language;
  name: string;
  title: string;
  description: string;
  instructions: string[];
  starter: string;
  hint: string;
};

const exercises: Exercise[] = [
  {
    id: "javascript",
    name: "JavaScript",
    title: "Sua primeira mensagem",
    description: "Faça o programa exibir uma mensagem no console.",
    instructions: ["Use console.log() para exibir uma mensagem de sua escolha."],
    starter: "// Sua primeira linha de código\n",
    hint: `Em JavaScript, console.log("texto") envia uma mensagem ao console.`,
  },
  {
    id: "python",
    name: "Python",
    title: "Saída de texto",
    description: "Escreva um programa que mostre uma mensagem na saída.",
    instructions: ["Use a função print() para exibir uma mensagem de sua escolha."],
    starter: "# Seu primeiro programa em Python\n",
    hint: "A função print() recebe o texto que você deseja exibir.",
  },
  {
    id: "cpp",
    name: "C++",
    title: "Mensagem no terminal",
    description: "Prepare um programa C++ que envie uma mensagem à saída padrão.",
    instructions: ["Inclua a biblioteca iostream.", "Implemente a função main().", "Use std::cout para exibir uma mensagem de sua escolha."],
    starter: "#include <iostream>\n\nint main() {\n    // Escreva seu código aqui\n    return 0;\n}\n",
    hint: "Use #include <iostream> e std::cout << \"Sua mensagem\" << std::endl; dentro de main().",
  },
];

export default function EditorPage() {
  const [language, setLanguage] = useState<Language>("javascript");
  const [code, setCode] = useState<Record<Language, string>>({
    javascript: exercises[0].starter,
    python: exercises[1].starter,
    cpp: exercises[2].starter,
  });
  const [showHint, setShowHint] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [consoleMessage, setConsoleMessage] = useState("Escolha uma linguagem e execute seu código pelo serviço isolado do CodeQuest.");
  const [checked, setChecked] = useState(false);
  const [running, setRunning] = useState(false);
  const [stdin, setStdin] = useState("");

  const exercise = exercises.find((item) => item.id === language)!;
  const currentCode = code[language];
  const isStructureReady = language === "javascript"
    ? /\\bconsole\\s*\\.\\s*log\\s*\\(/.test(currentCode)
    : language === "python"
      ? /\\bprint\\s*\\(/.test(currentCode)
      : /#\\s*include\\s*<iostream>/.test(currentCode)
        && /\\bint\\s+main\\s*\\(/.test(currentCode)
        && /\\b(?:std\\s*::\\s*)?cout\\s*<</.test(currentCode);

  const changeLanguage = (next: Language) => {
    setLanguage(next);
    setShowHint(false);
    setChecked(false);
    setConsoleMessage("Linguagem alterada. O código desta linguagem foi preservado.");
  };

  const checkStructure = () => {
    setChecked(true);
    setConsoleMessage(
      isStructureReady
        ? "Estrutura básica encontrada. Isso é apenas uma verificação estrutural, não uma execução do programa."
        : "Ainda faltam elementos da estrutura solicitada. Revise as instruções e a dica."
    );
  };

  const runCode = async () => {
    if (running) return;
    setRunning(true);
    setChecked(false);
    setConsoleMessage(`Executando ${exercise.name} no ambiente isolado...`);
    try {
      const result = await executeCode(language, code[language], stdin);
      const compileOutput = result.compile?.output?.trim();
      const runOutput = result.run.output?.trim();
      const output = [compileOutput, runOutput].filter(Boolean).join("\n");
      if (result.run.signal) {
        setConsoleMessage(output ? `${output}\nProcesso interrompido: ${result.run.signal}` : `Processo interrompido: ${result.run.signal}`);
      } else if (result.run.code !== 0 && !output) {
        setConsoleMessage(`Programa finalizado com código ${result.run.code ?? "desconhecido"}.`);
      } else {
        setConsoleMessage(output || "Programa finalizado sem saída.");
      }
    } catch (error) {
      setConsoleMessage(error instanceof Error ? error.message : "Não foi possível executar o código. Tente novamente.");
    } finally {
      setRunning(false);
    }
  };

  const resetCode = () => {
    setCode((current) => ({ ...current, [language]: exercise.starter }));
    setChecked(false);
    setConsoleMessage("Código restaurado ao modelo inicial.");
  };

  return (
    <div className="editor-page">
      <div className="page-title-block editor-title">
        <div className="eyebrow"><Code2 size={14} /> AMBIENTE DE DESENVOLVIMENTO</div>
        <h1>Editor de código<span className="title-dot">.</span></h1>
        <p>Pratique JavaScript, Python e C++ em um espaço feito para aprender.</p>
      </div>

      <section className="editor-workspace">
        <div className="editor-toolbar">
          <label className="editor-language">
            <span>LINGUAGEM</span>
            <select value={language} onChange={(event) => changeLanguage(event.target.value as Language)}>
              {exercises.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <ChevronDown size={14} />
          </label>
          <div className="editor-toolbar-actions">
            <button type="button" className="editor-tool-button" onClick={resetCode}><RotateCcw size={14} /> Restaurar</button>
            <button type="button" className="editor-tool-button" onClick={() => setShowHint((value) => !value)}>
              {showHint ? <EyeOff size={14} /> : <Lightbulb size={14} />}{showHint ? "Ocultar dica" : "Ver dica"}
            </button>
            <button type="button" className="editor-run-button" onClick={() => void runCode()} disabled={running}><Play size={14} /> {running ? "Executando..." : "Executar"}</button>
          </div>
        </div>

        <div className="editor-task">
          <div className="editor-task-heading">
            <div><span className="panel-kicker">DESAFIO INICIAL</span><h2>{exercise.title}</h2></div>
            <button type="button" className="editor-collapse" onClick={() => setShowInstructions((value) => !value)} aria-expanded={showInstructions}>
              <BookOpen size={15} /> {showInstructions ? "Ocultar instruções" : "Ver instruções"}
            </button>
          </div>
          <p>{exercise.description}</p>
          {showInstructions && <ul>{exercise.instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ul>}
          {showHint && <div className="editor-hint"><Lightbulb size={16} /><span>{exercise.hint}</span></div>}
        </div>

        <div className="editor-code-heading"><span><Code2 size={15} /> {exercise.name.toLowerCase() === "c++" ? "main.cpp" : exercise.id === "python" ? "main.py" : "main.js"}</span><span>MONACO EDITOR</span></div>
        <div className="monaco-frame">
          <Editor
            height="390px"
            language={language}
            theme="vs-dark"
            value={code[language]}
            onChange={(value) => {
              setCode((current) => ({ ...current, [language]: value ?? "" }));
              setChecked(false);
            }}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              fontFamily: "'DM Mono', monospace",
              lineNumbers: "on",
              roundedSelection: false,
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              wordWrap: "on",
              padding: { top: 16, bottom: 16 },
              suggestOnTriggerCharacters: true,
              quickSuggestions: true,
              accessibilitySupport: "auto",
            }}
          />
        </div>

        <section className="editor-stdin">
          <label htmlFor="editor-stdin-input">ENTRADA PADRÃO (STDIN)</label>
          <textarea
            id="editor-stdin-input"
            value={stdin}
            onChange={(event) => setStdin(event.target.value)}
            maxLength={4000}
            rows={3}
            placeholder={"Digite os dados que o programa deve receber. Ex.:\nMichel\n16"}
            spellCheck={false}
          />
          <span>Até 4.000 caracteres. Cada linha pode ser lida pelo seu programa.</span>
        </section>

        <div className="editor-actions-row">
          <button type="button" className="secondary-button" onClick={checkStructure}><Check size={14} /> Verificar estrutura</button>
          {checked && <span className={isStructureReady ? "editor-check-success" : "editor-check-error"} role="status">{isStructureReady ? "Estrutura básica localizada" : "Ainda falta parte da estrutura"}</span>}
        </div>

        <section className="editor-console">
          <div className="editor-console-heading"><span><Terminal size={15} /> CONSOLE / SAÍDA</span><button type="button" onClick={() => setConsoleMessage("Console limpo.")}>Limpar console</button></div>
          <p role="status">{consoleMessage}</p>
        </section>

        <section className="editor-preview">
          <div><Eye size={16} /><strong>Pré-visualização</strong></div>
          <p>A pré-visualização web será conectada aos desafios de HTML, CSS e JavaScript em uma etapa posterior.</p>
        </section>
      </section>
      <p className="editor-safety-note">O código é enviado ao Supabase e encaminhado ao serviço externo Judge0 para execução isolada. Não inclua senhas, tokens, dados pessoais ou código privado. O serviço público pode ficar indisponível ou apresentar fila.</p>
    </div>
  );
}
