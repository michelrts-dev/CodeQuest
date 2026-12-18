import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Code2, Play, Plus, Save, Terminal, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { executeCode } from "../lib/code-runner";

type Project = { id: string; name: string; language: "javascript" | "python" | "cpp"; code: string; updated_at: string };
const starters = { javascript: "// Seu projeto JavaScript\n", python: "# Seu projeto Python\n", cpp: "#include <iostream>\n\nint main() {\n    return 0;\n}\n" };

export default function ProjectsPage({ userId }: { userId: string }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState("Meu projeto");
  const [language, setLanguage] = useState<Project["language"]>("javascript");
  const [code, setCode] = useState(starters.javascript);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [running, setRunning] = useState(false);
  const [stdin, setStdin] = useState("");
  const [output, setOutput] = useState("A saída da execução aparecerá aqui.");

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("projects").select("id,name,language,code,updated_at").eq("user_id", userId).order("updated_at", { ascending: false });
      if (error) throw error;
      setProjects((data ?? []) as Project[]);
    } catch (error) {
      console.error("Erro ao carregar projetos:", error);
      setMessage("Não foi possível carregar seus projetos. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { void load(); }, [userId]);

  const openProject = (project: Project) => {
    setSelected(project.id); setName(project.name); setLanguage(project.language); setCode(project.code); setMessage(""); setConfirmDelete(false);
  };
  const newProject = () => {
    setSelected(null); setName("Meu projeto"); setLanguage("javascript"); setCode(starters.javascript); setMessage("Novo projeto. Salve para adicioná-lo à sua conta."); setConfirmDelete(false);
  };
  const run = async () => {
    if (running || !code.trim()) return;
    setRunning(true);
    setOutput("Executando no ambiente isolado...");
    try {
      const result = await executeCode(language, code, stdin);
      const compileOutput = result.compile?.output?.trim();
      const runOutput = result.run.output?.trim();
      const combined = [compileOutput, runOutput].filter(Boolean).join("\n");
      setOutput(result.run.signal ? `${combined}${combined ? "\n" : ""}Processo interrompido: ${result.run.signal}` : combined || (result.run.code === 0 ? "Programa finalizado sem saída." : `Programa finalizado com código ${result.run.code ?? "desconhecido"}.`));
    } catch (error) {
      setOutput(error instanceof Error ? error.message : "Não foi possível executar o código.");
    } finally {
      setRunning(false);
    }
  };
  const save = async () => {
    const cleanName = name.trim();
    if (!cleanName || cleanName.length > 60 || code.length > 20000) {
      setMessage("Informe um nome de até 60 caracteres e código de até 20.000 caracteres."); return;
    }
    setSaving(true);
    setMessage("");
    try {
      const payload = { name: cleanName, language, code, updated_at: new Date().toISOString() };
      const result = selected
        ? await supabase.from("projects").update(payload).eq("id", selected).eq("user_id", userId).select("id").maybeSingle()
        : await supabase.from("projects").insert({ ...payload, user_id: userId }).select("id").single();
      if (result.error || !result.data) throw result.error ?? new Error("Projeto não encontrado.");
      setSelected(result.data.id);
      setMessage("Projeto salvo na sua conta.");
      await load();
    } catch (error) {
      console.error("Erro ao salvar projeto:", error);
      setMessage("Não foi possível salvar o projeto. Verifique sua conexão e tente novamente.");
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    if (!selected) return;
    try {
      const { error } = await supabase.from("projects").delete().eq("id", selected).eq("user_id", userId);
      if (error) throw error;
      setProjects((items) => items.filter((item) => item.id !== selected));
      newProject();
      setMessage("Projeto excluído.");
    } catch (error) {
      console.error("Erro ao excluir projeto:", error);
      setMessage("Não foi possível excluir o projeto. Tente novamente.");
    } finally {
      setConfirmDelete(false);
    }
  };

  return <div className="detail-page">
    <div className="page-title-block"><div className="eyebrow"><Code2 size={14}/> SEU PORTFÓLIO</div><h1>Projetos<span className="title-dot">.</span></h1><p>Crie e salve seus códigos na sua conta para continuar depois.</p></div>
    <div className="panel" style={{ maxWidth: 900 }}>
      <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"space-between",alignItems:"center"}}><h2 style={{margin:0}}>Meus projetos</h2><button className="primary-button" type="button" onClick={newProject}><Plus size={15}/> Novo projeto</button></div>
      {loading ? <p role="status">Carregando projetos...</p> : projects.length === 0 ? <p>Você ainda não tem projetos salvos.</p> : <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:14}}>{projects.map((p)=><button key={p.id} type="button" className="secondary-button" onClick={()=>openProject(p)} aria-pressed={selected===p.id}>{p.name} · {p.language}</button>)}</div>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(220px,100%),1fr))",gap:12,marginTop:22}}>
        <label>Nome do projeto<input value={name} maxLength={60} onChange={e=>setName(e.target.value)} style={fieldStyle}/></label>
        <label>Linguagem<select value={language} onChange={e=>setLanguage(e.target.value as Project["language"])} style={fieldStyle}><option value="javascript">JavaScript</option><option value="python">Python</option><option value="cpp">C++</option></select></label>
      </div>
      <label style={{display:"block",marginTop:14}}>Código<textarea value={code} onChange={e=>setCode(e.target.value)} maxLength={20000} rows={14} spellCheck={false} style={{...fieldStyle,fontFamily:"monospace",resize:"vertical"}}/></label>
      <label style={{display:"block",marginTop:12}}>Entrada padrão (stdin)<textarea value={stdin} onChange={e=>setStdin(e.target.value)} maxLength={4000} rows={3} placeholder="Dados que o programa deve ler" style={{...fieldStyle,fontFamily:"monospace",resize:"vertical"}}/></label>
      <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:12}}><button className="primary-button" type="button" disabled={running} onClick={()=>void run()}><Play size={15}/>{running?"Executando...":"Executar código"}</button><button className="primary-button" type="button" disabled={saving} onClick={()=>void save()}><Save size={15}/>{saving?"Salvando...":"Salvar projeto"}</button>{selected&&!confirmDelete&&<button className="secondary-button" type="button" onClick={()=>setConfirmDelete(true)}><Trash2 size={15}/> Excluir</button>}{selected&&confirmDelete&&<><span role="status">Excluir este projeto permanentemente?</span><button className="secondary-button" type="button" onClick={()=>setConfirmDelete(false)}>Cancelar</button><button className="secondary-button" type="button" onClick={()=>void remove()}>Confirmar exclusão</button></>}</div>
      <section aria-label="Saída do programa" style={{marginTop:16,padding:14,borderRadius:9,background:"#090e18",border:"1px solid #303950"}}><div style={{display:"flex",alignItems:"center",gap:8,fontSize:11,color:"#aab5cc"}}><Terminal size={14}/> CONSOLE / SAÍDA</div><pre role="status" style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12,lineHeight:1.6,color:"#dce4f5",fontFamily:"monospace",margin:"12px 0 0"}}>{output}</pre></section>
      {message&&<p role="status" style={{marginTop:12}}>{message}</p>}
      <p style={{fontSize:11,color:"#929db4"}}>Até 20.000 caracteres por projeto. Os projetos são privados e vinculados à sua conta. A execução envia o código ao serviço externo de sandbox; não inclua senhas, tokens ou dados pessoais.</p>
    </div>
  </div>;
}
const fieldStyle: CSSProperties = { display:"block",width:"100%",marginTop:6,padding:"10px 12px",borderRadius:8,border:"1px solid #303950",background:"#0b101c",color:"#edf0ff",font:"inherit",fontSize:12 };
