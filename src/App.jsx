import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

const cestaBase = [
  { item: "Arroz", quantidade: 5, unidade: "kg" },
  { item: "Feijão", quantidade: 2, unidade: "kg" },
  { item: "Açúcar", quantidade: 2, unidade: "kg" },
  { item: "Óleo", quantidade: 2, unidade: "un" },
  { item: "Macarrão", quantidade: 3, unidade: "pct" },
  { item: "Sal", quantidade: 1, unidade: "kg" },
  { item: "Café", quantidade: 1, unidade: "pct" },
  { item: "Farinha", quantidade: 1, unidade: "kg" },
  { item: "Bolachas", quantidade: 1, unidade: "kg" },
];

const sqlSetup = `
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

create table if not exists public.doadores (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  endereco text not null,
  bairro text,
  telefone text,
  observacao text,
  created_at timestamptz not null default now()
);

create table if not exists public.beneficiarios (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  responsavel text not null,
  cpf text,
  telefone text,
  endereco text,
  bairro text,
  pessoas_casa integer default 0,
  situacao text,
  ultima_entrega text default '-',
  observacao text,
  created_at timestamptz not null default now()
);

create table if not exists public.estoque_itens (
  id uuid primary key default gen_random_uuid(),
  item text not null unique,
  quantidade numeric not null default 0,
  unidade text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.coletas (
  id uuid primary key default gen_random_uuid(),
  doador text not null,
  item text not null,
  quantidade numeric not null,
  unidade text not null,
  data text,
  status text not null default 'Pendente',
  created_at timestamptz not null default now()
);

create table if not exists public.entregas (
  id uuid primary key default gen_random_uuid(),
  beneficiario text not null,
  responsavel text not null,
  data text not null,
  status text not null default 'Entregue',
  cesta text not null default 'Cesta Básica Padrão',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.doadores enable row level security;
alter table public.beneficiarios enable row level security;
alter table public.estoque_itens enable row level security;
alter table public.coletas enable row level security;
alter table public.entregas enable row level security;

drop policy if exists "users can read own profile" on public.profiles;
drop policy if exists "users can insert own profile" on public.profiles;
drop policy if exists "users can update own profile" on public.profiles;
drop policy if exists "authenticated read doadores" on public.doadores;
drop policy if exists "authenticated write doadores" on public.doadores;
drop policy if exists "authenticated read beneficiarios" on public.beneficiarios;
drop policy if exists "authenticated write beneficiarios" on public.beneficiarios;
drop policy if exists "authenticated read estoque" on public.estoque_itens;
drop policy if exists "authenticated write estoque" on public.estoque_itens;
drop policy if exists "authenticated read coletas" on public.coletas;
drop policy if exists "authenticated write coletas" on public.coletas;
drop policy if exists "authenticated read entregas" on public.entregas;
drop policy if exists "authenticated write entregas" on public.entregas;

create policy "users can read own profile"
on public.profiles
for select
to authenticated
using (true);

create policy "users can insert own profile"
on public.profiles
for insert
to authenticated
with check (true);

create policy "users can update own profile"
on public.profiles
for update
to authenticated
using (true)
with check (true);

create policy "authenticated read doadores"
on public.doadores
for select
to authenticated
using (true);

create policy "authenticated write doadores"
on public.doadores
for all
to authenticated
using (true)
with check (true);

create policy "authenticated read beneficiarios"
on public.beneficiarios
for select
to authenticated
using (true);

create policy "authenticated write beneficiarios"
on public.beneficiarios
for all
to authenticated
using (true)
with check (true);

create policy "authenticated read estoque"
on public.estoque_itens
for select
to authenticated
using (true);

create policy "authenticated write estoque"
on public.estoque_itens
for all
to authenticated
using (true)
with check (true);

create policy "authenticated read coletas"
on public.coletas
for select
to authenticated
using (true);

create policy "authenticated write coletas"
on public.coletas
for all
to authenticated
using (true)
with check (true);

create policy "authenticated read entregas"
on public.entregas
for select
to authenticated
using (true);

create policy "authenticated write entregas"
on public.entregas
for all
to authenticated
using (true)
with check (true);
`;

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f4f6",
    color: "#111827",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  },
  container: {
    maxWidth: "1280px",
    margin: "0 auto",
  },
  card: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "18px",
    padding: "16px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
  },
  rowBetween: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  gridCards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
  },
  gridTwo: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "14px",
  },
  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #d1d5db",
    outline: "none",
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    minHeight: "90px",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #d1d5db",
    outline: "none",
    boxSizing: "border-box",
    resize: "vertical",
  },
  button: {
    padding: "12px 16px",
    borderRadius: "12px",
    border: "1px solid #111827",
    background: "#111827",
    color: "#ffffff",
    cursor: "pointer",
  },
  buttonOutline: {
    padding: "12px 16px",
    borderRadius: "12px",
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#111827",
    cursor: "pointer",
  },
  buttonDanger: {
    padding: "12px 16px",
    borderRadius: "12px",
    border: "1px solid #dc2626",
    background: "#dc2626",
    color: "#ffffff",
    cursor: "pointer",
  },
  badge: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: "999px",
    border: "1px solid #d1d5db",
    fontSize: "12px",
    background: "#fafafa",
  },
  sectionTitle: {
    fontSize: "22px",
    fontWeight: 700,
    margin: 0,
  },
  small: {
    color: "#6b7280",
    fontSize: "14px",
  },
  tabsWrap: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
    marginBottom: "16px",
  },
  tabBtn: (active) => ({
    padding: "10px 14px",
    borderRadius: "12px",
    border: active ? "1px solid #111827" : "1px solid #d1d5db",
    background: active ? "#111827" : "#ffffff",
    color: active ? "#ffffff" : "#111827",
    cursor: "pointer",
  }),
};

function Field({ label, children }) {
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <label style={{ fontSize: 14, fontWeight: 600 }}>{label}</label>
      {children}
    </div>
  );
}

function StatCard({ title, value, subtitle }) {
  return (
    <div style={styles.card}>
      <div style={{ fontSize: 14, color: "#6b7280" }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>{subtitle}</div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("painel");

  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [doadores, setDoadores] = useState([]);
  const [beneficiarios, setBeneficiarios] = useState([]);
  const [estoque, setEstoque] = useState([]);
  const [coletas, setColetas] = useState([]);
  const [entregas, setEntregas] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [busca, setBusca] = useState("");

  const [loginForm, setLoginForm] = useState({
    nome: "",
    email: "",
    password: "",
  });

  const [novoDoador, setNovoDoador] = useState({
    nome: "",
    endereco: "",
    bairro: "",
    telefone: "",
    observacao: "",
  });
  const [editandoDoadorId, setEditandoDoadorId] = useState(null);

  const [novoBeneficiario, setNovoBeneficiario] = useState({
    nome: "",
    responsavel: "",
    cpf: "",
    telefone: "",
    endereco: "",
    bairro: "",
    pessoas_casa: "",
    situacao: "",
    ultima_entrega: "-",
    observacao: "",
  });
  const [editandoBeneficiarioId, setEditandoBeneficiarioId] = useState(null);

  const [novaColeta, setNovaColeta] = useState({
    doador: "",
    item: "",
    quantidade: "",
    unidade: "kg",
    data: "",
    status: "Pendente",
  });

  const [novoItemEstoque, setNovoItemEstoque] = useState({
    item: "",
    quantidade: "",
    unidade: "kg",
  });

  const [novaEntrega, setNovaEntrega] = useState({
    beneficiario: "",
    responsavel: "",
    data: "",
    status: "Entregue",
    cesta: "Cesta Básica Padrão",
  });

  const clearFeedback = () => {
    setErro("");
    setSucesso("");
  };

  const resetDoadorForm = () => {
    setNovoDoador({
      nome: "",
      endereco: "",
      bairro: "",
      telefone: "",
      observacao: "",
    });
    setEditandoDoadorId(null);
  };

  const resetBeneficiarioForm = () => {
    setNovoBeneficiario({
      nome: "",
      responsavel: "",
      cpf: "",
      telefone: "",
      endereco: "",
      bairro: "",
      pessoas_casa: "",
      situacao: "",
      ultima_entrega: "-",
      observacao: "",
    });
    setEditandoBeneficiarioId(null);
  };

  const ensureProfile = async (user, nome = "") => {
    if (!supabase || !user) return null;

    try {
      const existing = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (existing.data) {
        setProfile(existing.data);
        return existing.data;
      }

      const payload = {
        id: user.id,
        nome: nome || user.user_metadata?.nome || user.email || "Administrador",
        role: "admin",
      };

      const inserted = await supabase
        .from("profiles")
        .insert([payload])
        .select()
        .single();

      if (inserted.data) {
        setProfile(inserted.data);
        return inserted.data;
      }

      return null;
    } catch (e) {
      console.error("Erro ensureProfile:", e);
      return null;
    }
  };

  const carregarTudo = async () => {
    clearFeedback();

    if (!supabase) {
      setErro("Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.");
      setLoading(false);
      return;
    }

    if (!session) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const [rDoadores, rBeneficiarios, rEstoque, rColetas, rEntregas] =
      await Promise.all([
        supabase
          .from("doadores")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("beneficiarios")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("estoque_itens")
          .select("*")
          .order("item", { ascending: true }),
        supabase
          .from("coletas")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("entregas")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

    const maybeError =
      rDoadores.error ||
      rBeneficiarios.error ||
      rEstoque.error ||
      rColetas.error ||
      rEntregas.error;

    if (maybeError) {
      setErro(maybeError.message);
      setLoading(false);
      return;
    }

    setDoadores(rDoadores.data || []);
    setBeneficiarios(rBeneficiarios.data || []);
    setEstoque(rEstoque.data || []);
    setColetas(rColetas.data || []);
    setEntregas(rEntregas.data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      setLoading(false);
      return;
    }

    let mounted = true;

    const timeout = setTimeout(() => {
      if (mounted) {
        console.warn("Timeout authLoading");
        setAuthLoading(false);
      }
    }, 4000);

    const init = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!mounted) return;

        if (error) {
          console.error(error);
          setErro(error.message);
        }

        const currentSession = data?.session || null;
        setSession(currentSession);

        if (currentSession?.user) {
          ensureProfile(currentSession.user).catch((e) =>
            console.error("Erro profile init:", e)
          );
        } else {
          setProfile(null);
        }
      } catch (e) {
        console.error("Erro init auth:", e);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (!mounted) return;

      setSession(currentSession || null);

      if (currentSession?.user) {
        ensureProfile(currentSession.user).catch((e) =>
          console.error("Erro profile event:", e)
        );
      } else {
        setProfile(null);
      }

      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session) {
      carregarTudo();
    }
  }, [session]);

  const doadoresFiltrados = useMemo(
    () =>
      doadores.filter((d) =>
        `${d.nome} ${d.endereco} ${d.bairro} ${d.telefone}`
          .toLowerCase()
          .includes(busca.toLowerCase())
      ),
    [doadores, busca]
  );

  const totalItens = estoque.reduce(
    (acc, item) => acc + Number(item.quantidade || 0),
    0
  );

  const pendentes = coletas.filter((c) => c.status === "Pendente").length;
  const coletados = coletas.filter((c) => c.status === "Coletado").length;

  const analiseCestas = useMemo(() => {
    let maximo = Infinity;

    const detalhes = cestaBase.map((base) => {
      const itemEstoque = estoque.find(
        (e) => e.item.toLowerCase() === base.item.toLowerCase()
      );

      const disponivel = Number(itemEstoque?.quantidade || 0);
      const possivel = Math.floor(disponivel / base.quantidade);
      maximo = Math.min(maximo, possivel);

      return {
        ...base,
        disponivel,
        possivel,
        status: disponivel >= base.quantidade ? "ok" : "faltando",
      };
    });

    if (!isFinite(maximo)) maximo = 0;

    return { maximo: Math.max(0, maximo), detalhes };
  }, [estoque]);

  const faltando = analiseCestas.detalhes.filter((i) => i.status === "faltando");

  const handleRegister = async () => {
    clearFeedback();

    if (!supabase || !loginForm.email || !loginForm.password) return;

    setSaving(true);

    const { data, error } = await supabase.auth.signUp({
      email: loginForm.email,
      password: loginForm.password,
      options: {
        data: { nome: loginForm.nome || "Administrador" },
      },
    });

    setSaving(false);

    if (error) {
      setErro(error.message);
      return;
    }

    if (data.user) {
      await ensureProfile(data.user, loginForm.nome || "Administrador");
    }

    setSucesso("Conta criada com sucesso.");
  };

  const handleLogin = async () => {
    clearFeedback();

    if (!supabase || !loginForm.email || !loginForm.password) return;

    setSaving(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: loginForm.email,
      password: loginForm.password,
    });

    setSaving(false);

    if (error) {
      setErro(error.message);
      return;
    }

    setSucesso("Login realizado com sucesso.");
  };

  const handleLogout = async () => {
    clearFeedback();

    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      setErro(error.message);
      return;
    }

    setProfile(null);
    setSession(null);
    setSucesso("Sessão encerrada.");
  };

  const iniciarEdicaoDoador = (doador) => {
    clearFeedback();

    setNovoDoador({
      nome: doador.nome || "",
      endereco: doador.endereco || "",
      bairro: doador.bairro || "",
      telefone: doador.telefone || "",
      observacao: doador.observacao || "",
    });

    setEditandoDoadorId(doador.id);
    setTab("doadores");
  };

  const excluirDoador = async (id) => {
    clearFeedback();

    if (!supabase) return;

    const confirmar = window.confirm(
      "Tem certeza que deseja excluir este doador?"
    );

    if (!confirmar) return;

    setSaving(true);

    const { error } = await supabase
      .from("doadores")
      .delete()
      .eq("id", id);

    setSaving(false);

    if (error) {
      setErro(error.message);
      return;
    }

    if (editandoDoadorId === id) resetDoadorForm();

    setSucesso("Doador excluído com sucesso.");
    carregarTudo();
  };

  const adicionarDoador = async () => {
    clearFeedback();

    if (!novoDoador.nome || !novoDoador.endereco || !supabase) return;

    setSaving(true);

    let error = null;

    if (editandoDoadorId) {
      const res = await supabase
        .from("doadores")
        .update(novoDoador)
        .eq("id", editandoDoadorId)
        .select();

      error = res.error;
    } else {
      const res = await supabase
        .from("doadores")
        .insert([novoDoador])
        .select();

      error = res.error;
    }

    setSaving(false);

    if (error) {
      setErro(error.message);
      return;
    }

    const isEditing = !!editandoDoadorId;
    resetDoadorForm();
    setSucesso(
      isEditing
        ? "Doador atualizado com sucesso."
        : "Doador salvo no banco."
    );
    carregarTudo();
  };

  const iniciarEdicaoBeneficiario = (b) => {
    clearFeedback();

    setNovoBeneficiario({
      nome: b.nome || "",
      responsavel: b.responsavel || "",
      cpf: b.cpf || "",
      telefone: b.telefone || "",
      endereco: b.endereco || "",
      bairro: b.bairro || "",
      pessoas_casa: String(b.pessoas_casa || ""),
      situacao: b.situacao || "",
      ultima_entrega: b.ultima_entrega || "-",
      observacao: b.observacao || "",
    });

    setEditandoBeneficiarioId(b.id);
    setTab("beneficiarios");
  };

  const excluirBeneficiario = async (id) => {
    clearFeedback();

    if (!supabase) return;

    const confirmar = window.confirm(
      "Tem certeza que deseja excluir este beneficiário?"
    );

    if (!confirmar) return;

    setSaving(true);

    const { error } = await supabase
      .from("beneficiarios")
      .delete()
      .eq("id", id);

    setSaving(false);

    if (error) {
      setErro(error.message);
      return;
    }

    if (editandoBeneficiarioId === id) resetBeneficiarioForm();

    setSucesso("Beneficiário excluído com sucesso.");
    carregarTudo();
  };

  const adicionarBeneficiario = async () => {
    clearFeedback();

    if (!novoBeneficiario.nome || !novoBeneficiario.responsavel || !supabase) {
      return;
    }

    setSaving(true);

    const payload = {
      ...novoBeneficiario,
      pessoas_casa: Number(novoBeneficiario.pessoas_casa || 0),
    };

    let error = null;

    if (editandoBeneficiarioId) {
      const res = await supabase
        .from("beneficiarios")
        .update(payload)
        .eq("id", editandoBeneficiarioId)
        .select();

      error = res.error;
    } else {
      const res = await supabase
        .from("beneficiarios")
        .insert([payload])
        .select();

      error = res.error;
    }

    setSaving(false);

    if (error) {
      setErro(error.message);
      return;
    }

    const isEditing = !!editandoBeneficiarioId;
    resetBeneficiarioForm();
    setSucesso(
      isEditing
        ? "Beneficiário atualizado com sucesso."
        : "Beneficiário salvo no banco."
    );
    carregarTudo();
  };

  const upsertEstoque = async (item, quantidade, unidade) => {
    const existente = estoque.find(
      (e) => e.item.toLowerCase() === item.toLowerCase()
    );

    if (existente) {
      return await supabase
        .from("estoque_itens")
        .update({
          quantidade: Number(existente.quantidade) + Number(quantidade),
        })
        .eq("id", existente.id)
        .select();
    }

    return await supabase
      .from("estoque_itens")
      .insert([{ item, quantidade: Number(quantidade), unidade }])
      .select();
  };

  const adicionarColeta = async () => {
    clearFeedback();

    if (
      !novaColeta.doador ||
      !novaColeta.item ||
      !novaColeta.quantidade ||
      !supabase
    ) {
      return;
    }

    setSaving(true);

    const payload = {
      ...novaColeta,
      quantidade: Number(novaColeta.quantidade),
    };

    const { error } = await supabase
      .from("coletas")
      .insert([payload])
      .select();

    if (!error && novaColeta.status === "Coletado") {
      const estoqueRes = await upsertEstoque(
        novaColeta.item,
        Number(novaColeta.quantidade),
        novaColeta.unidade
      );

      if (estoqueRes.error) {
        setSaving(false);
        setErro(estoqueRes.error.message);
        return;
      }
    }

    setSaving(false);

    if (error) {
      setErro(error.message);
      return;
    }

    setNovaColeta({
      doador: "",
      item: "",
      quantidade: "",
      unidade: "kg",
      data: "",
      status: "Pendente",
    });

    setSucesso("Coleta salva no banco.");
    carregarTudo();
  };

  const adicionarItemEstoque = async () => {
    clearFeedback();

    if (!novoItemEstoque.item || !novoItemEstoque.quantidade || !supabase) {
      return;
    }

    setSaving(true);

    const res = await upsertEstoque(
      novoItemEstoque.item,
      Number(novoItemEstoque.quantidade),
      novoItemEstoque.unidade
    );

    setSaving(false);

    if (res.error) {
      setErro(res.error.message);
      return;
    }

    setNovoItemEstoque({
      item: "",
      quantidade: "",
      unidade: "kg",
    });

    setSucesso("Estoque atualizado no banco.");
    carregarTudo();
  };

  const marcarColetaComoColetada = async (id) => {
    clearFeedback();

    const coleta = coletas.find((c) => c.id === id);

    if (!coleta || coleta.status === "Coletado" || !supabase) {
      return;
    }

    setSaving(true);

    const updateColeta = await supabase
      .from("coletas")
      .update({ status: "Coletado" })
      .eq("id", id)
      .select();

    if (updateColeta.error) {
      setSaving(false);
      setErro(updateColeta.error.message);
      return;
    }

    const estoqueRes = await upsertEstoque(
      coleta.item,
      coleta.quantidade,
      coleta.unidade
    );

    setSaving(false);

    if (estoqueRes.error) {
      setErro(estoqueRes.error.message);
      return;
    }

    setSucesso("Coleta concluída e estoque atualizado.");
    carregarTudo();
  };

  const montarCesta = () =>
    cestaBase.every((base) => {
      const itemEstoque = estoque.find(
        (e) => e.item.toLowerCase() === base.item.toLowerCase()
      );
      return Number(itemEstoque?.quantidade || 0) >= base.quantidade;
    });

  const registrarEntrega = async () => {
    clearFeedback();

    if (
      !novaEntrega.beneficiario ||
      !novaEntrega.responsavel ||
      !novaEntrega.data ||
      !supabase
    ) {
      return;
    }

    if (!montarCesta()) {
      setErro("Não há estoque suficiente para a cesta padrão.");
      return;
    }

    setSaving(true);

    const insertEntrega = await supabase
      .from("entregas")
      .insert([novaEntrega])
      .select();

    if (insertEntrega.error) {
      setSaving(false);
      setErro(insertEntrega.error.message);
      return;
    }

    for (const base of cestaBase) {
      const itemEstoque = estoque.find(
        (e) => e.item.toLowerCase() === base.item.toLowerCase()
      );

      if (!itemEstoque) continue;

      const updateEstoque = await supabase
        .from("estoque_itens")
        .update({
          quantidade: Number(itemEstoque.quantidade) - base.quantidade,
        })
        .eq("id", itemEstoque.id)
        .select();

      if (updateEstoque.error) {
        setSaving(false);
        setErro(updateEstoque.error.message);
        return;
      }
    }

    await supabase
      .from("beneficiarios")
      .update({ ultima_entrega: novaEntrega.data })
      .eq("nome", novaEntrega.beneficiario)
      .select();

    setSaving(false);

    setNovaEntrega({
      beneficiario: "",
      responsavel: "",
      data: "",
      status: "Entregue",
      cesta: "Cesta Básica Padrão",
    });

    setSucesso("Entrega registrada no banco e estoque baixado.");
    carregarTudo();
  };

  const relatorioResumo = {
    doadores: doadores.length,
    beneficiarios: beneficiarios.length,
    coletasPendentes: pendentes,
    coletasConcluidas: coletados,
    entregasRealizadas: entregas.length,
    cestasPossiveis: analiseCestas.maximo,
  };

  if (authLoading) {
    return (
      <div
        style={{
          ...styles.page,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div>Verificando acesso...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div
        style={{
          ...styles.page,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ width: "100%", maxWidth: 460 }}>
          <div style={styles.card}>
            <h2 style={{ marginTop: 0 }}>Acesso ao sistema</h2>

            {(erro || sucesso) && (
              <div
                style={{
                  marginBottom: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: erro ? "#fef2f2" : "#f0fdf4",
                  border: `1px solid ${erro ? "#fecaca" : "#bbf7d0"}`,
                }}
              >
                {erro || sucesso}
              </div>
            )}

            <div style={{ display: "grid", gap: 12 }}>
              <Field label="Nome">
                <input
                  style={styles.input}
                  value={loginForm.nome}
                  onChange={(e) =>
                    setLoginForm((p) => ({ ...p, nome: e.target.value }))
                  }
                />
              </Field>

              <Field label="E-mail">
                <input
                  style={styles.input}
                  value={loginForm.email}
                  onChange={(e) =>
                    setLoginForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </Field>

              <Field label="Senha">
                <input
                  type="password"
                  style={styles.input}
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm((p) => ({ ...p, password: e.target.value }))
                  }
                />
              </Field>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <button
                  style={styles.button}
                  onClick={handleLogin}
                  disabled={saving}
                >
                  Entrar
                </button>

                <button
                  style={styles.buttonOutline}
                  onClick={handleRegister}
                  disabled={saving}
                >
                  Criar conta
                </button>
              </div>

              <p style={styles.small}>
                Apenas usuários autenticados podem acessar e alterar os dados.
              </p>
            </div>
          </div>

          {!supabase && (
            <div
              style={{
                ...styles.card,
                marginTop: 12,
                background: "#fff7ed",
              }}
            >
              <strong>Supabase não configurado</strong>
              <p style={{ marginBottom: 0 }}>
                Crie o arquivo <code>.env</code> com a URL e a ANON KEY.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.rowBetween}>
          <div>
            <div style={styles.small}>Projeto Social</div>
            <h1 style={{ margin: "6px 0" }}>Salmos 23 Doações</h1>
            <div style={styles.small}>
              Banco real via Supabase para doadores, beneficiários, coletas,
              estoque e entregas.
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button style={styles.buttonOutline} onClick={carregarTudo}>
              Atualizar
            </button>
            <button style={styles.buttonOutline} onClick={handleLogout}>
              Sair
            </button>
          </div>
        </div>

        <div
          style={{
            marginTop: 12,
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <span style={styles.badge}>
            Igreja Assembleia de Deus - Salmos 23
          </span>
          <span style={styles.badge}>
            {profile?.role || "admin"} • {profile?.nome || session.user.email}
          </span>
        </div>

        {!supabase && (
          <div
            style={{
              ...styles.card,
              marginTop: 16,
              background: "#fff7ed",
            }}
          >
            <strong>Banco ainda não configurado</strong>
            <p>Crie um projeto no Supabase, rode este SQL e configure o .env:</p>
            <textarea
              readOnly
              value={sqlSetup}
              style={{ ...styles.textarea, minHeight: 260 }}
            />
          </div>
        )}

        {(erro || sucesso) && (
          <div
            style={{
              ...styles.card,
              marginTop: 16,
              background: erro ? "#fef2f2" : "#f0fdf4",
              borderColor: erro ? "#fecaca" : "#bbf7d0",
            }}
          >
            {erro || sucesso}
          </div>
        )}

        <div style={{ ...styles.gridCards, marginTop: 16 }}>
          <StatCard
            title="Doadores cadastrados"
            value={doadores.length}
            subtitle="Vindos do banco"
          />
          <StatCard
            title="Coletas pendentes"
            value={pendentes}
            subtitle="Aguardando retirada"
          />
          <StatCard
            title="Coletas concluídas"
            value={coletados}
            subtitle="Já coletadas"
          />
          <StatCard
            title="Volume em estoque"
            value={totalItens}
            subtitle="Soma de todos os itens"
          />
          <StatCard
            title="Beneficiários"
            value={beneficiarios.length}
            subtitle="Famílias cadastradas"
          />
        </div>

        {loading ? (
          <div style={{ marginTop: 20 }}>Carregando dados do banco...</div>
        ) : (
          <>
            <div style={{ ...styles.tabsWrap, marginTop: 18 }}>
              {[
                ["painel", "Painel"],
                ["doadores", "Doadores"],
                ["beneficiarios", "Beneficiários"],
                ["coletas", "Coletas"],
                ["estoque", "Estoque"],
                ["entregas", "Entregas"],
                ["cestas", "Cesta básica"],
                ["relatorios", "Relatórios"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  style={styles.tabBtn(tab === key)}
                  onClick={() => setTab(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "painel" && (
              <div style={styles.gridTwo}>
                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Coletas recentes</h3>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {coletas.map((coleta) => (
                      <div
                        key={coleta.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                        }}
                      >
                        <strong>{coleta.doador}</strong>
                        <div style={styles.small}>
                          {coleta.item} - {coleta.quantidade} {coleta.unidade}
                        </div>
                        <div style={styles.small}>
                          Data: {coleta.data || "Não informada"}
                        </div>

                        <div
                          style={{
                            marginTop: 10,
                            display: "flex",
                            gap: 8,
                            flexWrap: "wrap",
                          }}
                        >
                          <span style={styles.badge}>{coleta.status}</span>

                          {coleta.status === "Pendente" && (
                            <button
                              style={styles.buttonOutline}
                              onClick={() =>
                                marcarColetaComoColetada(coleta.id)
                              }
                              disabled={saving}
                            >
                              Marcar como coletado
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Situação da cesta básica</h3>

                  <div
                    style={{
                      marginTop: 12,
                      background: "#f5f5f5",
                      borderRadius: 14,
                      padding: 14,
                    }}
                  >
                    <div style={styles.small}>Cestas completas possíveis</div>
                    <div style={{ fontSize: 34, fontWeight: 700 }}>
                      {analiseCestas.maximo}
                    </div>
                  </div>

                  <div style={{ marginTop: 14 }}>
                    {faltando.length > 0 ? (
                      <div style={{ display: "grid", gap: 8 }}>
                        {faltando.map((item) => (
                          <div
                            key={item.item}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              padding: 10,
                              border: "1px dashed #d1d5db",
                              borderRadius: 12,
                            }}
                          >
                            <span>{item.item}</span>
                            <span>
                              {item.disponivel} {item.unidade}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={styles.small}>
                        Todos os itens mínimos da cesta estão disponíveis no
                        estoque.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === "doadores" && (
              <div style={styles.gridTwo}>
                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Lista de doadores</h3>

                  <div style={{ marginTop: 12 }}>
                    <input
                      style={styles.input}
                      placeholder="Buscar por nome, endereço ou bairro"
                      value={busca}
                      onChange={(e) => setBusca(e.target.value)}
                    />
                  </div>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {doadoresFiltrados.map((doador) => (
                      <div
                        key={doador.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                        }}
                      >
                        <div style={styles.rowBetween}>
                          <div>
                            <strong>{doador.nome}</strong>
                            <div style={styles.small}>
                              {doador.endereco} - {doador.bairro}
                            </div>
                            <div style={styles.small}>
                              Telefone: {doador.telefone}
                            </div>
                          </div>

                          <span style={styles.badge}>Doador</span>
                        </div>

                        {doador.observacao && (
                          <div style={{ ...styles.small, marginTop: 10 }}>
                            Obs.: {doador.observacao}
                          </div>
                        )}

                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            marginTop: 12,
                            flexWrap: "wrap",
                          }}
                        >
                          <button
                            style={styles.buttonOutline}
                            onClick={() => iniciarEdicaoDoador(doador)}
                          >
                            Editar
                          </button>

                          <button
                            style={styles.buttonDanger}
                            onClick={() => excluirDoador(doador.id)}
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>
                    {editandoDoadorId ? "Editar doador" : "Cadastrar doador"}
                  </h3>

                  <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
                    <Field label="Nome">
                      <input
                        style={styles.input}
                        value={novoDoador.nome}
                        onChange={(e) =>
                          setNovoDoador((p) => ({
                            ...p,
                            nome: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Endereço">
                      <input
                        style={styles.input}
                        value={novoDoador.endereco}
                        onChange={(e) =>
                          setNovoDoador((p) => ({
                            ...p,
                            endereco: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <div style={styles.gridTwo}>
                      <Field label="Bairro">
                        <input
                          style={styles.input}
                          value={novoDoador.bairro}
                          onChange={(e) =>
                            setNovoDoador((p) => ({
                              ...p,
                              bairro: e.target.value,
                            }))
                          }
                        />
                      </Field>

                      <Field label="Telefone">
                        <input
                          style={styles.input}
                          value={novoDoador.telefone}
                          onChange={(e) =>
                            setNovoDoador((p) => ({
                              ...p,
                              telefone: e.target.value,
                            }))
                          }
                        />
                      </Field>
                    </div>

                    <Field label="Observação">
                      <textarea
                        style={styles.textarea}
                        value={novoDoador.observacao}
                        onChange={(e) =>
                          setNovoDoador((p) => ({
                            ...p,
                            observacao: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        style={styles.button}
                        onClick={adicionarDoador}
                        disabled={saving}
                      >
                        {editandoDoadorId
                          ? "Atualizar doador"
                          : "Salvar no banco"}
                      </button>

                      {editandoDoadorId && (
                        <button
                          style={styles.buttonOutline}
                          onClick={resetDoadorForm}
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "beneficiarios" && (
              <div style={styles.gridTwo}>
                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Famílias beneficiárias</h3>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {beneficiarios.map((b) => (
                      <div
                        key={b.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                        }}
                      >
                        <div style={styles.rowBetween}>
                          <div>
                            <strong>{b.nome}</strong>
                            <div style={styles.small}>
                              Responsável: {b.responsavel}
                            </div>
                            <div style={styles.small}>CPF: {b.cpf}</div>
                            <div style={styles.small}>
                              Telefone: {b.telefone}
                            </div>
                            <div style={styles.small}>
                              {b.endereco} - {b.bairro}
                            </div>
                            <div style={styles.small}>
                              Pessoas na casa: {b.pessoas_casa}
                            </div>
                            <div style={styles.small}>
                              Situação: {b.situacao}
                            </div>
                            <div style={styles.small}>
                              Última entrega: {b.ultima_entrega}
                            </div>
                          </div>

                          <span style={styles.badge}>Beneficiário</span>
                        </div>

                        {b.observacao && (
                          <div style={{ ...styles.small, marginTop: 10 }}>
                            Obs.: {b.observacao}
                          </div>
                        )}

                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            marginTop: 12,
                            flexWrap: "wrap",
                          }}
                        >
                          <button
                            style={styles.buttonOutline}
                            onClick={() => iniciarEdicaoBeneficiario(b)}
                          >
                            Editar
                          </button>

                          <button
                            style={styles.buttonDanger}
                            onClick={() => excluirBeneficiario(b.id)}
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>
                    {editandoBeneficiarioId
                      ? "Editar beneficiário"
                      : "Cadastrar beneficiário"}
                  </h3>

                  <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
                    <Field label="Nome da família">
                      <input
                        style={styles.input}
                        value={novoBeneficiario.nome}
                        onChange={(e) =>
                          setNovoBeneficiario((p) => ({
                            ...p,
                            nome: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Responsável">
                      <input
                        style={styles.input}
                        value={novoBeneficiario.responsavel}
                        onChange={(e) =>
                          setNovoBeneficiario((p) => ({
                            ...p,
                            responsavel: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <div style={styles.gridTwo}>
                      <Field label="Telefone">
                        <input
                          style={styles.input}
                          value={novoBeneficiario.telefone}
                          onChange={(e) =>
                            setNovoBeneficiario((p) => ({
                              ...p,
                              telefone: e.target.value,
                            }))
                          }
                        />
                      </Field>

                      <Field label="Bairro">
                        <input
                          style={styles.input}
                          value={novoBeneficiario.bairro}
                          onChange={(e) =>
                            setNovoBeneficiario((p) => ({
                              ...p,
                              bairro: e.target.value,
                            }))
                          }
                        />
                      </Field>
                    </div>

                    <div style={styles.gridTwo}>
                      <Field label="CPF">
                        <input
                          style={styles.input}
                          value={novoBeneficiario.cpf}
                          onChange={(e) =>
                            setNovoBeneficiario((p) => ({
                              ...p,
                              cpf: e.target.value,
                            }))
                          }
                        />
                      </Field>

                      <Field label="Pessoas na casa">
                        <input
                          style={styles.input}
                          value={novoBeneficiario.pessoas_casa}
                          onChange={(e) =>
                            setNovoBeneficiario((p) => ({
                              ...p,
                              pessoas_casa: e.target.value,
                            }))
                          }
                        />
                      </Field>
                    </div>

                    <Field label="Endereço">
                      <input
                        style={styles.input}
                        value={novoBeneficiario.endereco}
                        onChange={(e) =>
                          setNovoBeneficiario((p) => ({
                            ...p,
                            endereco: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Situação da família">
                      <input
                        style={styles.input}
                        value={novoBeneficiario.situacao}
                        onChange={(e) =>
                          setNovoBeneficiario((p) => ({
                            ...p,
                            situacao: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Observação">
                      <textarea
                        style={styles.textarea}
                        value={novoBeneficiario.observacao}
                        onChange={(e) =>
                          setNovoBeneficiario((p) => ({
                            ...p,
                            observacao: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        style={styles.button}
                        onClick={adicionarBeneficiario}
                        disabled={saving}
                      >
                        {editandoBeneficiarioId
                          ? "Atualizar beneficiário"
                          : "Salvar no banco"}
                      </button>

                      {editandoBeneficiarioId && (
                        <button
                          style={styles.buttonOutline}
                          onClick={resetBeneficiarioForm}
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "coletas" && (
              <div style={styles.gridTwo}>
                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Agenda de coletas</h3>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {coletas.map((coleta) => (
                      <div
                        key={coleta.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                        }}
                      >
                        <strong>{coleta.doador}</strong>
                        <div style={styles.small}>Item: {coleta.item}</div>
                        <div style={styles.small}>
                          Quantidade: {coleta.quantidade} {coleta.unidade}
                        </div>
                        <div style={styles.small}>
                          Data: {coleta.data || "Não informada"}
                        </div>

                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            marginTop: 12,
                            flexWrap: "wrap",
                          }}
                        >
                          <span style={styles.badge}>{coleta.status}</span>

                          {coleta.status === "Pendente" && (
                            <button
                              style={styles.buttonOutline}
                              onClick={() =>
                                marcarColetaComoColetada(coleta.id)
                              }
                              disabled={saving}
                            >
                              Concluir coleta
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Registrar coleta</h3>

                  <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
                    <Field label="Doador">
                      <input
                        style={styles.input}
                        value={novaColeta.doador}
                        onChange={(e) =>
                          setNovaColeta((p) => ({
                            ...p,
                            doador: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <div style={styles.gridTwo}>
                      <Field label="Item">
                        <input
                          style={styles.input}
                          value={novaColeta.item}
                          onChange={(e) =>
                            setNovaColeta((p) => ({
                              ...p,
                              item: e.target.value,
                            }))
                          }
                        />
                      </Field>

                      <Field label="Quantidade">
                        <input
                          style={styles.input}
                          value={novaColeta.quantidade}
                          onChange={(e) =>
                            setNovaColeta((p) => ({
                              ...p,
                              quantidade: e.target.value,
                            }))
                          }
                        />
                      </Field>
                    </div>

                    <div style={styles.gridTwo}>
                      <Field label="Unidade">
                        <select
                          style={styles.input}
                          value={novaColeta.unidade}
                          onChange={(e) =>
                            setNovaColeta((p) => ({
                              ...p,
                              unidade: e.target.value,
                            }))
                          }
                        >
                          <option value="kg">kg</option>
                          <option value="un">un</option>
                          <option value="pct">pct</option>
                          <option value="lt">lt</option>
                        </select>
                      </Field>

                      <Field label="Status">
                        <select
                          style={styles.input}
                          value={novaColeta.status}
                          onChange={(e) =>
                            setNovaColeta((p) => ({
                              ...p,
                              status: e.target.value,
                            }))
                          }
                        >
                          <option value="Pendente">Pendente</option>
                          <option value="Coletado">Coletado</option>
                        </select>
                      </Field>
                    </div>

                    <Field label="Data">
                      <input
                        style={styles.input}
                        value={novaColeta.data}
                        onChange={(e) =>
                          setNovaColeta((p) => ({
                            ...p,
                            data: e.target.value,
                          }))
                        }
                        placeholder="31/03/2026"
                      />
                    </Field>

                    <button
                      style={styles.button}
                      onClick={adicionarColeta}
                      disabled={saving}
                    >
                      Salvar no banco
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === "estoque" && (
              <div style={styles.gridTwo}>
                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Itens em estoque</h3>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {estoque.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                        }}
                      >
                        <div style={styles.rowBetween}>
                          <strong>{item.item}</strong>
                          <span style={styles.badge}>{item.unidade}</span>
                        </div>

                        <div
                          style={{
                            fontSize: 28,
                            fontWeight: 700,
                            marginTop: 8,
                          }}
                        >
                          {item.quantidade}
                        </div>

                        <div style={styles.small}>Disponível em estoque</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Adicionar ao estoque</h3>

                  <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
                    <Field label="Item">
                      <input
                        style={styles.input}
                        value={novoItemEstoque.item}
                        onChange={(e) =>
                          setNovoItemEstoque((p) => ({
                            ...p,
                            item: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <div style={styles.gridTwo}>
                      <Field label="Quantidade">
                        <input
                          style={styles.input}
                          value={novoItemEstoque.quantidade}
                          onChange={(e) =>
                            setNovoItemEstoque((p) => ({
                              ...p,
                              quantidade: e.target.value,
                            }))
                          }
                        />
                      </Field>

                      <Field label="Unidade">
                        <select
                          style={styles.input}
                          value={novoItemEstoque.unidade}
                          onChange={(e) =>
                            setNovoItemEstoque((p) => ({
                              ...p,
                              unidade: e.target.value,
                            }))
                          }
                        >
                          <option value="kg">kg</option>
                          <option value="un">un</option>
                          <option value="pct">pct</option>
                          <option value="lt">lt</option>
                        </select>
                      </Field>
                    </div>

                    <button
                      style={styles.button}
                      onClick={adicionarItemEstoque}
                      disabled={saving}
                    >
                      Salvar no banco
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === "entregas" && (
              <div style={styles.gridTwo}>
                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Entregas realizadas</h3>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {entregas.map((entrega) => (
                      <div
                        key={entrega.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                        }}
                      >
                        <strong>{entrega.beneficiario}</strong>
                        <div style={styles.small}>
                          Responsável: {entrega.responsavel}
                        </div>
                        <div style={styles.small}>{entrega.cesta}</div>
                        <div style={styles.small}>Data: {entrega.data}</div>

                        <div style={{ marginTop: 10 }}>
                          <span style={styles.badge}>{entrega.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>
                    Registrar entrega de cesta
                  </h3>

                  <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
                    <Field label="Beneficiário">
                      <input
                        style={styles.input}
                        value={novaEntrega.beneficiario}
                        onChange={(e) =>
                          setNovaEntrega((p) => ({
                            ...p,
                            beneficiario: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Responsável">
                      <input
                        style={styles.input}
                        value={novaEntrega.responsavel}
                        onChange={(e) =>
                          setNovaEntrega((p) => ({
                            ...p,
                            responsavel: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Data">
                      <input
                        style={styles.input}
                        value={novaEntrega.data}
                        onChange={(e) =>
                          setNovaEntrega((p) => ({
                            ...p,
                            data: e.target.value,
                          }))
                        }
                        placeholder="31/03/2026"
                      />
                    </Field>

                    <div
                      style={{
                        background: "#f5f5f5",
                        borderRadius: 12,
                        padding: 12,
                        fontSize: 14,
                      }}
                    >
                      {montarCesta()
                        ? "Há estoque para montar a cesta padrão."
                        : "Não há estoque suficiente para montar a cesta padrão."}
                    </div>

                    <button
                      style={styles.button}
                      onClick={registrarEntrega}
                      disabled={!montarCesta() || saving}
                    >
                      Entregar cesta
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === "cestas" && (
              <div style={styles.gridTwo}>
                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Base da cesta básica</h3>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {cestaBase.map((item) => (
                      <div
                        key={item.item}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div>
                          <strong>{item.item}</strong>
                          <div style={styles.small}>Necessário por cesta</div>
                        </div>

                        <span style={styles.badge}>
                          {item.quantidade} {item.unidade}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Montagem automática</h3>

                  <div
                    style={{
                      marginTop: 12,
                      background: "#f5f5f5",
                      borderRadius: 14,
                      padding: 14,
                    }}
                  >
                    <div style={styles.small}>
                      Quantidade máxima de cestas completas
                    </div>
                    <div style={{ fontSize: 34, fontWeight: 700 }}>
                      {analiseCestas.maximo}
                    </div>
                  </div>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {analiseCestas.detalhes.map((item) => (
                      <div
                        key={item.item}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <div>
                          <strong>{item.item}</strong>
                          <div style={styles.small}>
                            Estoque: {item.disponivel} {item.unidade} |
                            Necessário: {item.quantidade} {item.unidade}
                          </div>
                        </div>

                        <span style={styles.badge}>
                          {item.status === "ok" ? "Disponível" : "Faltando"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "relatorios" && (
              <div style={styles.gridTwo}>
                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Resumo geral</h3>

                  <div style={{ ...styles.gridCards, marginTop: 12 }}>
                    <StatCard
                      title="Doadores"
                      value={relatorioResumo.doadores}
                      subtitle=""
                    />
                    <StatCard
                      title="Beneficiários"
                      value={relatorioResumo.beneficiarios}
                      subtitle=""
                    />
                    <StatCard
                      title="Coletas pendentes"
                      value={relatorioResumo.coletasPendentes}
                      subtitle=""
                    />
                    <StatCard
                      title="Coletas concluídas"
                      value={relatorioResumo.coletasConcluidas}
                      subtitle=""
                    />
                    <StatCard
                      title="Entregas"
                      value={relatorioResumo.entregasRealizadas}
                      subtitle=""
                    />
                    <StatCard
                      title="Cestas possíveis"
                      value={relatorioResumo.cestasPossiveis}
                      subtitle=""
                    />
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Relatório de estoque</h3>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {estoque.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div>
                          <strong>{item.item}</strong>
                          <div style={styles.small}>Disponível no estoque</div>
                        </div>

                        <span style={styles.badge}>
                          {item.quantidade} {item.unidade}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Relatório de entregas</h3>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {entregas.map((entrega) => (
                      <div
                        key={entrega.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                        }}
                      >
                        <strong>{entrega.beneficiario}</strong>
                        <div style={styles.small}>
                          Responsável: {entrega.responsavel}
                        </div>
                        <div style={styles.small}>Data: {entrega.data}</div>
                        <div style={styles.small}>{entrega.cesta}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.card}>
                  <h3 style={styles.sectionTitle}>Relatório de beneficiários</h3>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {beneficiarios.map((b) => (
                      <div
                        key={b.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          padding: 14,
                        }}
                      >
                        <strong>{b.nome}</strong>
                        <div style={styles.small}>
                          Responsável: {b.responsavel}
                        </div>
                        <div style={styles.small}>Situação: {b.situacao}</div>
                        <div style={styles.small}>
                          Última entrega: {b.ultima_entrega}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
