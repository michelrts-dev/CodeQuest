import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://michelrts-dev.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const outputLimit = 12000;
const languages = {
  javascript: { id: 102, name: "JavaScript (Node.js 22)" },
  python: { id: 100, name: "Python 3.12" },
  cpp: { id: 105, name: "C++ (GCC 14)" },
} as const;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "Entre na sua conta para executar código." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !supabaseAnonKey) {
    return json({ error: "Autenticação do executor não está configurada." }, 503);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return json({ error: "Sessão inválida. Entre novamente." }, 401);

  let body: { language?: unknown; code?: unknown; stdin?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "O corpo da solicitação precisa ser JSON válido." }, 400);
  }

  if (typeof body.language !== "string" || !Object.hasOwn(languages, body.language)) {
    return json({ error: "Linguagem não suportada." }, 400);
  }
  if (typeof body.code !== "string" || body.code.length === 0 || body.code.length > 20000) {
    return json({ error: "O código deve ter entre 1 e 20.000 caracteres." }, 400);
  }
  if (body.stdin !== undefined && (typeof body.stdin !== "string" || body.stdin.length > 4000)) {
    return json({ error: "A entrada padrão pode ter no máximo 4.000 caracteres." }, 400);
  }

  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey) return json({ error: "Controle de uso do executor não está configurado." }, 503);
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: withinQuota, error: quotaError } = await admin.rpc("consume_code_execution_quota", {
    p_user_id: user.id,
  });
  if (quotaError) return json({ error: "Não foi possível validar o limite de execuções." }, 503);
  if (!withinQuota) {
    return json({ error: "Você atingiu o limite de 10 execuções por minuto. Aguarde um pouco e tente novamente." }, 429);
  }

  const runnerUrl = (Deno.env.get("JUDGE0_API_URL") ?? "https://ce.judge0.com").replace(/\/+$/, "");
  const config = languages[body.language as keyof typeof languages];

  try {
    const submissionResponse = await fetch(
      `${runnerUrl}/submissions?base64_encoded=false&wait=false`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(7000),
        body: JSON.stringify({
          language_id: config.id,
          source_code: body.code,
          stdin: body.stdin ?? "",
          cpu_time_limit: 2,
          cpu_extra_time: 1,
          wall_time_limit: 5,
          memory_limit: 128000,
        }),
      },
    );
    const submission = await submissionResponse.json().catch(() => null);
    if (!submissionResponse.ok || typeof submission?.token !== "string") {
      return json({
        error: submissionResponse.status === 429
          ? "O serviço de execução está ocupado. Aguarde alguns segundos e tente novamente."
          : "O serviço de execução não aceitou o programa agora.",
      }, submissionResponse.status === 429 ? 503 : 502);
    }

    const fields = "stdout,stderr,compile_output,message,status,time,memory";
    for (let attempt = 0; attempt < 24; attempt += 1) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 400));
      const resultResponse = await fetch(
        `${runnerUrl}/submissions/${encodeURIComponent(submission.token)}?base64_encoded=false&fields=${fields}`,
        { signal: AbortSignal.timeout(5000) },
      );
      const result = await resultResponse.json().catch(() => null);
      if (!resultResponse.ok || !result || typeof result.status?.id !== "number") {
        return json({ error: "Não foi possível consultar o resultado da execução." }, 502);
      }

      if (result.status.id === 1 || result.status.id === 2) continue;

      const compileOutput = String(result.compile_output ?? "").slice(0, outputLimit);
      const stdout = String(result.stdout ?? "").slice(0, outputLimit);
      const stderr = String(result.stderr ?? "").slice(0, outputLimit);
      const message = String(result.message ?? "").slice(0, 1000);
      const successful = result.status.id === 3;
      const runOutput = [stdout, stderr, message].filter(Boolean).join("\n").slice(0, outputLimit);

      return json({
        language: config.name,
        version: "Judge0",
        compile: compileOutput
          ? { output: compileOutput, code: successful ? 0 : result.status.id }
          : null,
        run: {
          stdout,
          stderr,
          output: runOutput,
          code: successful ? 0 : result.status.id,
          signal: null,
        },
      });
    }

    return json({
      error: "A fila de execução está demorando mais que o esperado. Tente novamente em alguns segundos.",
    }, 504);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return json({
      error: message.includes("Timeout")
        ? "O serviço de execução demorou demais para responder."
        : "Não foi possível conectar ao serviço de execução agora.",
    }, 502);
  }
});
