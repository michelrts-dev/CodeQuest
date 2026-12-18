import { useState, type FormEvent } from "react";
import { Code2, KeyRound, LogIn, Mail, UserPlus } from "lucide-react";
import { supabase } from "../lib/supabase";

type AuthMode = "login" | "signup" | "recovery" | "update-password";

export default function AuthScreen({
  recoveryMode = false,
  onRecoveryComplete,
}: {
  recoveryMode?: boolean;
  onRecoveryComplete?: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>(recoveryMode ? "update-password" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pendingConfirmation, setPendingConfirmation] = useState(false);

  const changeMode = (next: AuthMode) => {
    setMode(next);
    setPassword("");
    setConfirmPassword("");
    setMessage("");
    setError("");
    setPendingConfirmation(false);
  };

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
          options: { emailRedirectTo: window.location.href },
        });
        if (authError) throw authError;
        if (!data.session) {
          setPendingConfirmation(true);
          setMessage("Cadastro realizado! Agora abra sua caixa de entrada e clique no link de confirmação enviado pelo CodeQuest. Confira também Spam e Promoções. Você só poderá fazer login depois de confirmar o e-mail.");
        }
      } else if (mode === "login") {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
      } else if (mode === "recovery") {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.href,
        });
        if (authError) throw authError;
        setMessage("Se existir uma conta para esse e-mail, enviaremos um link para redefinir sua senha.");
      } else {
        if (password.length < 8) {
          setError("A senha precisa ter pelo menos 8 caracteres.");
          return;
        }
        if (password !== confirmPassword) {
          setError("As senhas não coincidem.");
          return;
        }
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setMessage("Senha atualizada. Sua conta está pronta para continuar.");
        setPassword("");
        setConfirmPassword("");
        onRecoveryComplete?.();
      }
    } catch (cause) {
      const raw = cause instanceof Error ? cause.message.toLowerCase() : "";
      if (raw.includes("invalid login credentials")) {
        setError("E-mail ou senha incorretos.");
      } else if (raw.includes("email not confirmed")) {
        setError("Confirme seu e-mail pelo link enviado antes de entrar.");
      } else if (raw.includes("password should be") || raw.includes("password must")) {
        setError("A senha não atende aos requisitos. Use pelo menos 8 caracteres.");
      } else if (raw.includes("rate limit") || raw.includes("too many requests")) {
        setError("Muitas tentativas. Aguarde um pouco antes de tentar novamente.");
      } else if (raw.includes("invalid") && raw.includes("redirect")) {
        setError("O endereço de retorno ainda não está autorizado no painel do Supabase.");
      } else {
        setError("Não foi possível concluir. Confira os dados e tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  const resendConfirmation = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: window.location.href },
      });
      if (resendError) throw resendError;
      setMessage("Se a conta estiver aguardando confirmação, um novo e-mail será enviado.");
    } catch {
      setError("Não foi possível reenviar agora. Aguarde um pouco e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const title = mode === "login" ? "Entre no universo."
    : mode === "signup" ? "Crie sua conta."
    : mode === "recovery" ? "Recupere o acesso."
    : "Nova senha.";
  const description = mode === "login" ? "Continue aprendendo e evoluindo no CodeQuest."
    : mode === "signup" ? "Salve seu progresso e leve sua jornada com você."
    : mode === "recovery" ? "Informe o e-mail da sua conta para receber um link de recuperação."
    : "Escolha uma nova senha para proteger sua conta.";
  const submitLabel = mode === "login" ? "Entrar"
    : mode === "signup" ? "Criar conta"
    : mode === "recovery" ? "Enviar link de recuperação"
    : "Salvar nova senha";

  return (
    <main className="auth-screen">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand"><span><Code2 size={23} /></span> CODE<span>QUEST</span></div>
        <div className="eyebrow">SUA JORNADA COMEÇA AQUI</div>
        <h1 id="auth-title">{title}</h1>
        <p className="auth-description">{description}</p>
        {mode === "signup" && (
          <p className="auth-message" role="note">
            <strong>Importante:</strong> depois de criar a conta, você precisará abrir o e-mail de confirmação e clicar no link enviado. Verifique também as pastas Spam e Promoções. Só será possível entrar após essa confirmação.
          </p>
        )}
        <form onSubmit={submit}>
          {mode !== "update-password" && (
            <>
              <label htmlFor="auth-email">E-MAIL</label>
              <input id="auth-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required maxLength={254} disabled={loading} />
            </>
          )}
          {mode !== "recovery" && (
            <>
              <label htmlFor="auth-password">{mode === "update-password" ? "NOVA SENHA" : "SENHA"}</label>
              <input id="auth-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} maxLength={72} required disabled={loading} />
            </>
          )}
          {mode === "update-password" && (
            <>
              <label htmlFor="auth-confirm-password">CONFIRMAR NOVA SENHA</label>
              <input id="auth-confirm-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={72} required disabled={loading} />
            </>
          )}
          <button className="primary-button auth-submit" type="submit" disabled={loading}>
            {mode === "login" ? <LogIn size={16} /> : mode === "signup" ? <UserPlus size={16} /> : mode === "recovery" ? <Mail size={16} /> : <KeyRound size={16} />}
            {loading ? "Aguarde..." : submitLabel}
          </button>
        </form>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {message && <p className="auth-message" role="status">{message}</p>}
        {pendingConfirmation && (
          <button className="auth-link-button" type="button" onClick={() => void resendConfirmation()} disabled={loading}>
            Reenviar e-mail de confirmação
          </button>
        )}
        {mode === "login" && (
          <div className="auth-recovery"><button type="button" onClick={() => changeMode("recovery")}>Esqueci minha senha</button></div>
        )}
        {!recoveryMode && mode !== "update-password" && (
          <div className="auth-switch">
            {mode === "signup" ? (
              <>Já possui uma conta? <button type="button" onClick={() => changeMode("login")}>Fazer login</button></>
            ) : mode === "recovery" ? (
              <button type="button" onClick={() => changeMode("login")}>Voltar ao login</button>
            ) : (
              <>Ainda não tem uma conta? <button type="button" onClick={() => changeMode("signup")}>Criar conta</button></>
            )}
          </div>
        )}
        <p className="auth-footnote">Sua conta protege seu progresso. Nunca compartilhe sua senha.</p>
      </section>
    </main>
  );
}
