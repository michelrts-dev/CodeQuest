import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import AuthScreen from "./components/AuthScreen";
import MissionsPage from "./components/MissionsPage";
import EditorPage from "./components/EditorPage";
import ProjectsPage from "./components/ProjectsPage";
import type { ReactNode } from "react";
import {
  Activity, ArrowRight, Award, BookOpen, ChevronRight, CircleHelp,
  Code2, Compass, Crown, Flame, Gamepad2, Gem, Globe2,
  LayoutDashboard, LockKeyhole, Menu, Rocket, Settings2, ShieldCheck,
  Sparkles, Swords, Trophy, Users, X, Zap,
} from "lucide-react";
import { learningWorlds, type LearningWorld } from "./data/worlds";

type Section = "Visão geral" | "Mundos" | "Missões" | "Editor" | "Projetos" | "Comunidade" | "Configurações";

const navigation: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: "Visão geral", icon: LayoutDashboard },
  { label: "Mundos", icon: Compass },
  { label: "Missões", icon: Swords },
  { label: "Editor", icon: Code2 },
  { label: "Projetos", icon: Code2 },
  { label: "Comunidade", icon: Users },
  { label: "Configurações", icon: Settings2 },
];

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(false);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) console.error("Não foi possível recuperar a sessão:", error);
      setSession(data.session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  if (authLoading) return <div className="auth-loading" role="status">Preparando sua jornada...</div>;
  if (recoveryMode) return <AuthScreen recoveryMode onRecoveryComplete={() => setRecoveryMode(false)} />;
  if (!session) return <AuthScreen />;
  return <AuthenticatedApp session={session} />;
}

function AuthenticatedApp({ session }: { session: Session }) {
  const [section, setSection] = useState<Section>("Visão geral");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedWorld, setSelectedWorld] = useState<LearningWorld | null>(null);
  const [displayName, setDisplayName] = useState("Novato");
  const [totalXp, setTotalXp] = useState(0);
  const [completedChallenges, setCompletedChallenges] = useState(0);
  const worlds = learningWorlds.map((world) => world.id === 1
    ? { ...world, progress: Math.round((completedChallenges / 6) * 100), status: completedChallenges >= 6 ? "completed" as const : "available" as const }
    : world);
  const level = Math.floor(totalXp / 100) + 1;

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      const { data, error } = await supabase.from("profiles").select("display_name, xp").eq("id", session.user.id).maybeSingle();
      if (error) { console.error("Erro ao carregar perfil:", error); return; }
      if (data) {
        if (active) {
          setDisplayName(data.display_name);
          setTotalXp(data.xp);
        }
      } else {
        const { error: insertError } = await supabase.from("profiles").insert({ id: session.user.id, display_name: "Novato" });
        if (insertError) console.error("Erro ao criar perfil:", insertError);
      }
    };
    void loadProfile();
    return () => { active = false; };
  }, [session.user.id]);

  useEffect(() => {
    let active = true;
    supabase.from("challenge_completions").select("challenge_id", { count: "exact", head: true }).eq("user_id", session.user.id)
      .then(({ count, error }) => { if (active && !error) setCompletedChallenges(count ?? 0); });
    return () => { active = false; };
  }, [session.user.id, section]);

  const saveDisplayName = async (name: string) => {
    const normalized = name.trim().slice(0, 20) || "Novato";
    const { error } = await supabase.from("profiles").update({ display_name: normalized, updated_at: new Date().toISOString() }).eq("id", session.user.id);
    if (error) throw error;
    setDisplayName(normalized);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error("Erro ao encerrar sessão:", error);
  };

  const openSection = (next: Section) => {
    setSection(next);
    setSidebarOpen(false);
    setSelectedWorld(null);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Code2 size={22} /></div>
          <span>CODE<span className="brand-accent">QUEST</span></span>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Fechar menu"><X size={19} /></button>
        </div>

        <div className="profile-card">
          <div className="avatar">{displayName.slice(0, 1).toUpperCase()}</div>
          <div className="profile-copy"><strong>{displayName}</strong><span>Explorador • Nível {String(level).padStart(2, "0")}</span></div>
          <span className="online-dot" />
        </div>

        <div className="nav-label">JORNADA</div>
        <nav className="main-nav" aria-label="Navegação principal">
          {navigation.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${section === label ? "active" : ""}`} onClick={() => openSection(label)}>
              <Icon size={18} /><span>{label}</span>{section === label && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="nav-label nav-label-spaced">SUA EVOLUÇÃO</div>
        <div className="side-stats">
          <div><span className="stat-icon purple"><Zap size={15} /></span><span>Experiência</span><strong>{totalXp} XP</strong></div>
          <div><span className="stat-icon orange"><Flame size={15} /></span><span>Sequência</span><strong>0 dias</strong></div>
          <div><span className="stat-icon gold"><Trophy size={15} /></span><span>Desafios concluídos</span><strong>{completedChallenges} / 6</strong></div>
        </div>

        <div className="sidebar-bottom">
          <div className="help-card"><CircleHelp size={17} /><div><strong>Precisa de ajuda?</strong><span>Consulte o guia da jornada.</span></div><ChevronRight size={16} /></div>
          <button className="nav-item settings-button" onClick={() => openSection("Configurações")}><Settings2 size={18} /><span>Configurações</span></button>
          <div className="sidebar-version">CODEQUEST <span>ALPHA 0.1</span></div>
        </div>
      </aside>

      {sidebarOpen && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Abrir menu"><Menu size={21} /></button>
          <div className="breadcrumb"><span>CODEQUEST</span><ChevronRight size={14} /><strong>{section.toUpperCase()}</strong></div>
          <div className="topbar-actions">
            <div className="top-pill"><Flame size={15} /><strong>0</strong><span>dias</span></div>
            <div className="top-pill xp-pill"><Zap size={15} /><strong>{totalXp}</strong><span>XP</span></div>
            <button className="icon-button notification-button" aria-label="Notificações"><Activity size={18} /><i /></button>
            <div className="top-avatar">{displayName.slice(0, 1).toUpperCase()}</div>
          </div>
        </header>

        <div className="page-content">
          {selectedWorld ? (
            <WorldDetail world={selectedWorld} onBack={() => setSelectedWorld(null)} onOpenMissions={() => openSection("Missões")} onOpenEditor={() => openSection("Editor")} />
          ) : section === "Visão geral" ? (
            <Dashboard xp={totalXp} level={level} completedChallenges={completedChallenges} worlds={worlds} onOpenWorld={setSelectedWorld} onOpenSection={openSection} />
          ) : section === "Mundos" ? (
            <WorldsPage worlds={worlds} onOpenWorld={setSelectedWorld} />
          ) : section === "Missões" ? (
            <MissionsPage userId={session.user.id} totalXp={totalXp} onXpChange={setTotalXp} />
          ) : section === "Editor" ? (
            <EditorPage />
          ) : section === "Projetos" ? (
            <ProjectsPage userId={session.user.id} />
          ) : section === "Configurações" ? (
            <SettingsPage displayName={displayName} email={session.user.email ?? ""} onSave={saveDisplayName} onSignOut={signOut} />
          ) : (
            <ComingSoon section={section} />
          )}
        </div>
      </main>
    </div>
  );
}

function Dashboard({ xp, level, completedChallenges, worlds, onOpenWorld, onOpenSection }: { xp: number; level: number; completedChallenges: number; worlds: LearningWorld[]; onOpenWorld: (world: LearningWorld) => void; onOpenSection: (section: Section) => void }) {
  return (
    <>
      <section className="welcome-row">
        <div><div className="eyebrow"><Sparkles size={14} /> SUA PRÓXIMA CONQUISTA COMEÇA AGORA</div><h1>Bem-vindo à jornada<span className="title-dot">.</span></h1><p>O universo da programação está esperando por você. Pronto para evoluir?</p></div>
        <div className="welcome-level"><div className="level-orbit"><Crown size={25} /></div><span>NÍVEL ATUAL</span><strong>{String(level).padStart(2, "0")}</strong><small>Aprendiz de Código</small></div>
      </section>

      <section className="hero-card">
        <div className="hero-grid" />
        <div className="hero-content">
          <div className="hero-tag"><span /> MISSÃO PRINCIPAL</div>
          <h2>Desperte seu<br /><span>potencial</span> digital.</h2>
          <p>Todo grande desenvolvedor começou com uma primeira linha de código. Sua história começa no Núcleo da Programação.</p>
          <button className="primary-button" onClick={() => onOpenWorld(worlds[0])}>Continuar jornada <ArrowRight size={17} /></button>
          <div className="hero-meta"><span><BookOpen size={14} /> 6 desafios iniciais</span><span><Gem size={14} /> +300 XP disponíveis</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="planet-ring ring-one" /><div className="planet-ring ring-two" />
          <div className="planet"><Code2 size={62} strokeWidth={1.25} /></div>
          <div className="float-chip chip-one"><span>01</span> LOGIC_CORE</div>
          <div className="float-chip chip-two"><Zap size={14} /> SYSTEM ONLINE</div>
          <div className="float-node node-one" /><div className="float-node node-two" />
        </div>
      </section>

      <section className="stats-grid">
        <StatCard icon={<Zap size={18} />} label="Experiência total" value={String(xp)} suffix="XP" note={`${xp % 100}/100 XP para o próximo nível`} tone="purple" />
        <StatCard icon={<Flame size={18} />} label="Sequência atual" value="0" suffix="dias" note="Começa após sua primeira atividade" tone="orange" />
        <StatCard icon={<ShieldCheck size={18} />} label="Domínio geral" value="0" suffix="%" note="Indicador em desenvolvimento" tone="cyan" />
        <StatCard icon={<Award size={18} />} label="Desafios concluídos" value={String(completedChallenges)} suffix="/ 6" note="Desafios iniciais de programação" tone="gold" />
      </section>

      <section className="section-heading"><div><div className="eyebrow">EXPLORE E APRENDA</div><h2>Seus mundos</h2><p>Cada mundo é uma nova habilidade para desbloquear.</p></div><button className="text-button" onClick={() => onOpenSection("Mundos")}>Ver todos <ArrowRight size={16} /></button></section>
      <section className="world-grid">
        {worlds.slice(0, 4).map((world) => <WorldCard key={world.id} world={world} onClick={() => onOpenWorld(world)} />)}
      </section>

      <section className="bottom-grid">
        <div className="panel mission-panel"><div className="panel-heading"><div><span className="panel-kicker">OBJETIVO DO DIA</span><h3>Pequenos passos, grandes códigos.</h3></div><div className="panel-icon"><Rocket size={19} /></div></div><p>Complete uma atividade para manter sua sequência e fortalecer sua lógica.</p><button className="secondary-button" onClick={() => onOpenSection("Missões")}>Ver missões <ArrowRight size={15} /></button></div>
        <div className="panel community-panel"><div className="community-icon"><Globe2 size={22} /></div><span className="panel-kicker">UM UNIVERSO COMPARTILHADO</span><h3>Aprenda em equipe.</h3><p>Em breve, explore desafios com outros jogadores, participe de equipes e compartilhe seus projetos.</p><div className="community-footer"><div className="mini-avatars"><span>M</span><span>+</span><span>+</span></div><span>Multiplayer em desenvolvimento</span></div></div>
      </section>
      <footer className="page-footer"><span>CODEQUEST © 2026</span><span>CONSTRUA. APRENDA. EVOLUA.</span></footer>
    </>
  );
}

function StatCard({ icon, label, value, suffix, note, tone }: { icon: ReactNode; label: string; value: string; suffix: string; note: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-card-icon ${tone}`}>{icon}</div><span className="stat-label">{label}</span><div className="stat-value">{value}<small>{suffix}</small></div><span className="stat-note">{note}</span></div>;
}

function WorldCard({ world, onClick }: { world: LearningWorld; onClick: () => void }) {
  const locked = world.status === "locked";
  return <button className={`world-card ${world.color} ${locked ? "locked" : ""}`} onClick={onClick}>
    <div className="world-card-top"><span className="world-number">MUNDO {String(world.id).padStart(2, "0")}</span>{locked ? <LockKeyhole size={16} /> : <span className="world-status">DISPONÍVEL</span>}</div>
    <div className="world-symbol">{world.symbol}</div><span className="world-language">{world.language}</span><h3>{world.name}</h3><p>{world.subtitle}</p>
    <div className="world-card-bottom"><div className="world-progress"><div><span>Progresso</span><strong>{world.progress}%</strong></div><div className="progress-track"><span style={{ width: `${world.progress}%` }} /></div></div><ChevronRight size={18} /></div>
  </button>;
}

function WorldsPage({ worlds, onOpenWorld }: { worlds: LearningWorld[]; onOpenWorld: (world: LearningWorld) => void }) {
  return <><div className="page-title-block"><div className="eyebrow"><Compass size={14} /> MAPA DA JORNADA</div><h1>Seus mundos<span className="title-dot">.</span></h1><p>Oito territórios. Novas habilidades. Uma jornada de evolução.</p></div><div className="world-grid all-worlds">{worlds.map((world) => <WorldCard key={world.id} world={world} onClick={() => onOpenWorld(world)} />)}</div></>;
}

function WorldDetail({ world, onBack, onOpenMissions, onOpenEditor }: { world: LearningWorld; onBack: () => void; onOpenMissions: () => void; onOpenEditor: () => void }) {
  const locked = world.status === "locked";
  return <div className="detail-page"><button className="back-button" onClick={onBack}>← Voltar aos mundos</button><div className={`detail-banner ${world.color}`}><span className="world-number">MUNDO {String(world.id).padStart(2, "0")}</span><div className="detail-symbol">{world.symbol}</div><span className="world-language">{world.language}</span><h1>{world.name}</h1><p>{world.subtitle}</p></div><div className="panel detail-panel"><div className="eyebrow">STATUS DO MUNDO</div><h2>{locked ? "Este mundo ainda está bloqueado." : "Sua jornada continua aqui."}</h2><p>{locked ? "Conclua os requisitos dos mundos anteriores para desbloquear este território. O progresso será liberado conforme seu domínio prático evoluir." : world.id === 1 ? "Este mundo está disponível para testes. A primeira versão oferece seis desafios introdutórios e um editor para praticar JavaScript, Python e C++." : "Este território está disponível para exploração. As lições e desafios serão adicionados nas próximas etapas do desenvolvimento."}</p><div className="detail-meta"><span><BookOpen size={16} /> {world.id === 1 ? "6 desafios iniciais disponíveis" : `${world.lessons} lições planejadas`}</span><span><Activity size={16} /> {world.progress}% de progresso</span></div>{locked ? <div className="locked-note"><LockKeyhole size={16} /> Requisitos de desbloqueio ainda não implementados.</div> : world.id === 1 ? <div className="detail-actions"><button className="primary-button" type="button" onClick={onOpenMissions}>Começar missões <ChevronRight size={15} /></button><button className="secondary-button" type="button" onClick={onOpenEditor}>Abrir editor <Code2 size={15} /></button></div> : null}</div></div>;
}

function SettingsPage({ displayName, email, onSave, onSignOut }: { displayName: string; email: string; onSave: (name: string) => Promise<void>; onSignOut: () => Promise<void> }) {
  const [name, setName] = useState(displayName);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setSaveError("");
    try {
      await onSave(name);
      setName(name.trim().slice(0, 20) || "Novato");
      setSaved(true);
    } catch {
      setSaveError("Não foi possível salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="detail-page">
      <div className="page-title-block"><div className="eyebrow"><Settings2 size={14} /> PERSONALIZE SUA JORNADA</div><h1>Configurações<span className="title-dot">.</span></h1><p>Preferências básicas do seu perfil neste dispositivo.</p></div>
      <form className="panel" onSubmit={submit} style={{ maxWidth: 560 }}>
        <div className="panel-kicker">PERFIL DA CONTA</div><h3 style={{ margin: "8px 0 6px" }}>Nome de exibição</h3>
        <p style={{ color: "#929db4", fontSize: 11, lineHeight: 1.7 }}>Esse nome aparece na interface e fica vinculado à sua conta.</p>
        <label style={{ display: "block", color: "#aab4c9", fontSize: 10, marginTop: 16 }}>E-MAIL DA CONTA</label>
        <p style={{ color: "#edf0ff", fontSize: 12, margin: "6px 0 0" }}>{email}</p>
        <label htmlFor="display-name" style={{ display: "block", color: "#aab4c9", fontSize: 10, margin: "18px 0 7px" }}>COMO QUER SER IDENTIFICADO?</label>
        <input id="display-name" value={name} onChange={(event) => { setName(event.target.value); setSaved(false); }} maxLength={20} autoComplete="nickname" style={{ width: "100%", padding: "11px 12px", borderRadius: 8, border: "1px solid #303950", background: "#0b101c", color: "#edf0ff", font: "inherit", fontSize: 12 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
          <button className="primary-button" type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar perfil"}</button>
          {saved && <span role="status" style={{ color: "#6fd9b0", fontSize: 10 }}>Perfil salvo na sua conta.</span>}
          {saveError && <span role="alert" style={{ color: "#ff9b9b", fontSize: 10 }}>{saveError}</span>}
        </div>
      </form>
      <div className="panel" style={{ maxWidth: 560, marginTop: 14 }}>
        <div className="panel-kicker">PRIVACIDADE E DADOS</div><h3 style={{ margin: "8px 0 6px" }}>Dados da conta</h3>
        <p style={{ color: "#929db4", fontSize: 11, lineHeight: 1.7, marginBottom: 0 }}>Seu perfil fica salvo no banco de dados do CodeQuest e protegido por políticas que limitam o acesso à sua própria conta.</p>
        <button className="secondary-button" type="button" onClick={() => void onSignOut()}>Sair da conta</button>
      </div>
    </div>
  );
}

function ComingSoon({ section }: { section: Exclude<Section, "Visão geral" | "Mundos" | "Configurações"> }) {
  const Icon = section === "Missões" ? Swords : section === "Projetos" ? Code2 : Users;
  const description = section === "Missões" ? "Desafios diários, contratos e objetivos especiais." : section === "Projetos" ? "Seu portfólio de projetos e experiências práticas." : "Equipes, guildas, torneios e colaboração multiplayer.";
  return <div className="coming-soon"><div className="coming-icon"><Icon size={30} /></div><div className="eyebrow">EM DESENVOLVIMENTO</div><h1>{section}<span className="title-dot">.</span></h1><p>{description}</p><div className="coming-line"><Gamepad2 size={16} /> Este módulo será construído nas próximas etapas.</div></div>;
}

export default App;