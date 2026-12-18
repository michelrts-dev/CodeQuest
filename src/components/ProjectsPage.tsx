import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Code2, Plus, Save, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";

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

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("projects").select("id,name,language,code,updated_at").eq("user_id", userId).order("updated_at", { ascending: false });
    if (error) setMessage("Não foi possível carregar seus projetos.");
    else setProjects((data ?? []) as Project[]);
    setLoading(false);
  };
  useEffect(() => { void load(); }, [userId]);

  const openProject = (project: Project) => {
    setSelected(project.id); setName(project.name); setLanguage(project.language); setCode(project.code); setMessage(""); setConfirmDelete(false);
  };
  const newProject = () => {
    setSelected(null); setName("Meu projeto"); setLanguage("javascript"); setCode(starters.javascript); setMessage("Novo projeto. Salve para adicioná-lo à sua conta."); setConfirmDelete(false);
  };
  const save = async () => {
    const cleanName = name.trim();
    if (!cleanName || cleanName.length > 60 || code.length > 20000) {
      setMessage("Informe um nome de até 60 caracteres e código de até 20.000 caracteres."); return;
    }
    setSaving(true); setMessage("");
    const payload = { name: cleanName, language, code, updated_at: new Date().toISOString() };
    const result = selected
      ? await supabase.from("projects").update(payload).eq("id", selected).eq("user_id", userId).select("id").maybeSingle()
      : await supabase.from("projects").insert({ ...payload, user_id: userId }).select("id").single();
    if (result.error || !result.data) setMessage("Não foi possível salvar. Tente novamente.");
    else { setSelected(result.data.id); setMessage("Projeto salvo na sua conta."); await load(); }
    setSaving(false);
  };
  const remove = async () => {
    if (!selected) return;
    const { error } = await supabase.from("projects").delete().eq("id", selected).eq("user_id", userId);
    if (error) setMessage("Não foi possível excluir o projeto.");
    else { setProjects((items) => items.filter((item) => item.id !== selected)); newProject(); setMessage("Projeto excluído."); }
    setConfirmDelete(false);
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
      <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:12}}><button className="primary-button" type="button" disabled={saving} onClick={()=>void save()}><Save size={15}/>{saving?"Salvando...":"Salvar projeto"}</button>{selected&&!confirmDelete&&<button className="secondary-button" type="button" onClick={()=>setConfirmDelete(true)}><Trash2 size={15}/> Excluir</button>}{selected&&confirmDelete&&<><span role="status">Excluir este projeto permanentemente?</span><button className="secondary-button" type="button" onClick={()=>setConfirmDelete(false)}>Cancelar</button><button className="secondary-button" type="button" onClick={()=>void remove()}>Confirmar exclusão</button></>}</div>
      {message&&<p role="status" style={{marginTop:12}}>{message}</p>}
      <p style={{fontSize:11,color:"#929db4"}}>Até 20.000 caracteres por projeto. Os projetos são privados e vinculados à sua conta.</p>
    </div>
  </div>;
}
const fieldStyle: CSSProperties = { display:"block",width:"100%",marginTop:6,padding:"10px 12px",borderRadius:8,border:"1px solid #303950",background:"#0b101c",color:"#edf0ff",font:"inherit",fontSize:12 };
