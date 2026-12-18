import { supabase } from "./supabase";

export type CodeLanguage = "javascript" | "python" | "cpp";

type ExecutionResult = {
  language: string;
  version: string;
  compile: { output: string; code: number | null } | null;
  run: {
    stdout: string;
    stderr: string;
    output: string;
    code: number | null;
    signal: string | null;
  };
};

export async function executeCode(language: CodeLanguage, code: string): Promise<ExecutionResult> {
  const { data, error } = await supabase.functions.invoke<ExecutionResult | { error: string }>(
    "execute-code",
    { body: { language, code } },
  );

  if (error) {
    throw new Error("Não foi possível acessar o serviço de execução. Verifique sua conexão e tente novamente.");
  }
  if (!data) throw new Error("O executor não retornou uma resposta.");
  if ("error" in data) throw new Error(data.error);
  return data;
}
