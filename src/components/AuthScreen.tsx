import { useState, type FormEvent } from "react";
import { Code2, LogIn, UserPlus } from "lucide-react";
import { supabase } from "../lib/supabase";

type AuthMode = "login" | "signup";

export default function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (authError) throw authError;
        if (!data.session) {
          setMessage("Cadastro iniciado. Confira seu e-mail para confirmar a conta e depois entre no CodeQuest.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
      }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      setError(message.toLowerCase().includes("invalid login credentials")
        ? "E-mail ou senha incorretos."
        : "Não foi possível concluir. Confira os dados e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand"><span><Code2 size={23} /></span> CODE<span>QUEST</span></div>
        <div className="eyebrow">SUA JORNADA COMEÇA AQUI</div>
        <h1 id="auth-title">{mode === "login" ? "Entre no universo." : "Crie sua conta."}</h1>
        <p className="auth-description">
          {mode === "login" ? "Continue aprendendo e evoluindo no CodeQuest." : "Salve seu progresso e leve sua jornada com você."}
        </p>
        <form onSubmit={submit}>
          <label htmlFor="auth-email">E-MAIL</label>
          <input id="auth-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required maxLength={254} />
          <label htmlFor="auth-password">SENHA</label>
          <input id="auth-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required />
          <button className="primary-button auth-submit" type="submit" disabled={loading}>
            {mode === "login" ? <LogIn size={16} /> : <UserPlus size={16} />}
            {loading ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {message && <p className="auth-message" role="status">{message}</p>}
        <div className="auth-switch">
          {mode === "login" ? "Ainda não tem uma conta?" : "Já possui uma conta?"}
          <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setMessage(""); }}>
            {mode === "login" ? "Criar conta" : "Fazer login"}
          </button>
        </div>
        <p className="auth-footnote">Sua conta protege seu progresso. Nunca compartilhe sua senha.</p>
      </section>
    </main>
  );
}
