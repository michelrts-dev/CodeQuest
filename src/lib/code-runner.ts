import { FunctionsHttpError } from "@supabase/supabase-js";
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

export async function executeCode(language: CodeLanguage, code: string, stdin = ""): Promise<ExecutionResult> {
  const { data, error } = await supabase.functions.invoke<ExecutionResult | { error: string }>(
    "execute-code",
    { body: { language, code, stdin } },
  );

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const response = await error.context.json().catch(() => null) as { error?: string } | null;
      throw new Error(response?.error ?? "O serviço de execução recusou a solicitação.");
    }
    throw new Error("Não foi possível acessar o serviço de execução. Verifique sua conexão e tente novamente.");
  }
  if (!data) throw new Error("O executor não retornou uma resposta.");
  if ("error" in data) throw new Error(data.error);
  return data;
}
