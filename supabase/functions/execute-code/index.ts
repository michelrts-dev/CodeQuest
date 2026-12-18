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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Entre na sua conta para executar código." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !supabaseAnonKey) return json({ error: "Autenticação do executor não está configurada." }, 503);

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

  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey) return json({ error: "Controle de uso do executor não está configurado." }, 503);
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: withinQuota, error: quotaError } = await admin.rpc("consume_code_execution_quota", {
    p_user_id: user.id,
  });
  if (quotaError) return json({ error: "Não foi possível validar o limite de execuções." }, 503);
  if (!withinQuota) return json({ error: "Você atingiu o limite de 10 execuções por minuto. Aguarde um pouco e tente novamente." }, 429);

  const languages = {
    javascript: { aliases: ["javascript", "js", "node"], filename: "main.js" },
    python: { aliases: ["python", "py"], filename: "main.py" },
    cpp: { aliases: ["c++", "cpp"], filename: "main.cpp" },
  } as const;

  if (typeof body.language !== "string" || !Object.hasOwn(languages, body.language)) {
    return json({ error: "Linguagem não suportada." }, 400);
  }
  if (typeof body.code !== "string" || body.code.length === 0 || body.code.length > 20000) {
    return json({ error: "O código deve ter entre 1 e 20.000 caracteres." }, 400);
  }
  if (body.stdin !== undefined && (typeof body.stdin !== "string" || body.stdin.length > 4000)) {
    return json({ error: "A entrada padrão pode ter no máximo 4.000 caracteres." }, 400);
  }

  const runnerUrl = Deno.env.get("PISTON_API_URL")?.replace(/\/+$/, "");
  if (!runnerUrl) {
    return json({ error: "O executor de código ainda não foi conectado. A infraestrutura isolada está em preparação." }, 503);
  }

  const config = languages[body.language as keyof typeof languages];
  try {
    const runtimesResponse = await fetch(`${runnerUrl}/api/v2/runtimes`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!runtimesResponse.ok) return json({ error: "Não foi possível consultar as linguagens do executor." }, 502);
    const runtimes = await runtimesResponse.json();
    const runtime = Array.isArray(runtimes)
      ? runtimes.find((item: { language?: string; aliases?: string[] }) =>
          config.aliases.includes((item.language ?? "").toLowerCase()) ||
          (item.aliases ?? []).some((alias: string) => config.aliases.includes(alias.toLowerCase())))
      : undefined;
    if (!runtime?.language || !runtime?.version) {
      return json({ error: "Esta linguagem ainda não está instalada no executor." }, 503);
    }

    const executionResponse = await fetch(`${runnerUrl}/api/v2/execute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(16000),
      body: JSON.stringify({
        language: runtime.language,
        version: runtime.version,
        files: [{ name: config.filename, content: body.code }],
        stdin: body.stdin ?? "",
        compile_timeout: 10000,
        run_timeout: 3000,
        compile_memory_limit: 268435456,
        run_memory_limit: 134217728,
      }),
    });
    const result = await executionResponse.json().catch(() => null);
    if (!executionResponse.ok) {
      return json({ error: typeof result?.message === "string" ? result.message.slice(0, 500) : "Falha no executor." }, 502);
    }

    return json({
      language: runtime.language,
      version: runtime.version,
      compile: result.compile ? {
        output: String(result.compile.output ?? "").slice(0, 12000),
        code: result.compile.code,
      } : null,
      run: {
        stdout: String(result.run?.stdout ?? "").slice(0, 12000),
        stderr: String(result.run?.stderr ?? "").slice(0, 12000),
        output: String(result.run?.output ?? "").slice(0, 12000),
        code: result.run?.code ?? null,
        signal: result.run?.signal ?? null,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return json({ error: message.includes("Timeout") ? "A execução demorou demais e foi interrompida." : "Não foi possível conectar ao executor agora." }, 502);
  }
});
