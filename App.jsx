import React, { useState, useEffect, useRef } from 'react';
import {
  Shield, Home, ClipboardList, LifeBuoy, Camera, Video, Upload, X, Send,
  Clock, AlertCircle, CheckCircle2, ChevronRight, Lock, Eye, EyeOff,
  FileText, Trash2, Phone, MessageCircle, MapPin, Calendar, Info
} from 'lucide-react';

const COLORS = {
  bg: '#F6F8F7',
  surface: '#FFFFFF',
  ink: '#1C2B2A',
  inkSoft: '#3E4E4C',
  muted: '#6C7B79',
  border: '#DCE6E3',
  teal: '#2C6E68',
  tealDark: '#1F534F',
  sage: '#E4EEEA',
  sageBorder: '#C7DBD4',
  coral: '#D85C3C',
  coralDark: '#A5401F',
  coralBg: '#FBE7E0',
  amber: '#C98A2E',
  amberBg: '#FCEFD9',
  green: '#2E8B57',
  greenBg: '#E3F3E9',
};

const TYPES = [
  { id: 'verbal', label: 'Verbal', hint: 'Xingamentos, apelidos, ameaças' },
  { id: 'fisico', label: 'Físico', hint: 'Empurrões, agressões, danos a objetos' },
  { id: 'virtual', label: 'Virtual', hint: 'Redes sociais, mensagens, grupos' },
  { id: 'exclusao', label: 'Exclusão social', hint: 'Isolamento proposital, boatos' },
  { id: 'outro', label: 'Outro', hint: 'Situação não listada acima' },
];

const STATUS_META = {
  recebida: { label: 'Recebida', color: COLORS.amber, bg: COLORS.amberBg, Icon: Clock },
  analise: { label: 'Em análise', color: COLORS.teal, bg: COLORS.sage, Icon: AlertCircle },
  concluida: { label: 'Concluída', color: COLORS.green, bg: COLORS.greenBg, Icon: CheckCircle2 },
};

// Cole aqui a URL gerada ao implantar o Apps Script como "App da Web" (veja apps-script-abrigo.gs).
const GA_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbzXK7h8MFDj8Bkrb9X5LAb5NYoyV2m6aaItnRTeVl7495fHajaumvvrGZaZBGxx7GGZ/exec';

// window.storage só existe dentro do ambiente do Claude. Fora dele (ex: GitHub Pages),
// usamos localStorage no navegador com a mesma interface (list/get/set).
const storage = {
  async list(prefix) {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix));
    return { keys };
  },
  async get(key) {
    const value = localStorage.getItem(key);
    return value !== null ? { key, value } : null;
  },
  async set(key, value) {
    localStorage.setItem(key, value);
    return { key, value };
  },
};

function genProtocol() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `AB-${n}`;
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch (e) {
    return '';
  }
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.recebida;
  const { Icon } = meta;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      background: meta.bg, color: meta.color, fontWeight: 600,
      fontSize: 12.5, padding: '5px 10px', borderRadius: 999,
      fontFamily: "'Inter', sans-serif",
    }}>
      <Icon size={13} strokeWidth={2.5} />
      {meta.label}
    </span>
  );
}

function Ticket({ report }) {
  const type = TYPES.find(t => t.id === report.tipo);
  return (
    <div style={{
      position: 'relative', display: 'flex', background: COLORS.surface,
      border: `1px solid ${COLORS.border}`, borderRadius: 16, overflow: 'hidden',
      boxShadow: '0 1px 2px rgba(28,43,42,0.04)',
    }}>
      <div style={{ flex: 1, padding: '18px 20px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
          <StatusBadge status={report.status} />
          <span style={{ fontSize: 12, color: COLORS.muted, fontFamily: "'Inter', sans-serif" }}>
            {formatDate(report.criadoEm)}
          </span>
        </div>
        <p style={{ margin: '0 0 4px', fontFamily: "'Fraunces', serif", fontSize: 17, fontWeight: 600, color: COLORS.ink }}>
          {type ? type.label : 'Ocorrência'}
        </p>
        <p style={{
          margin: 0, fontSize: 13.5, color: COLORS.inkSoft, fontFamily: "'Inter', sans-serif",
          overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: 1.5,
        }}>
          {report.descricao}
        </p>
        {report.local && (
          <p style={{ margin: '8px 0 0', fontSize: 12.5, color: COLORS.muted, display: 'flex', alignItems: 'center', gap: 5, fontFamily: "'Inter', sans-serif" }}>
            <MapPin size={12} /> {report.local}
          </p>
        )}
      </div>
      <div style={{
        position: 'relative', width: 122, flexShrink: 0, background: COLORS.sage,
        borderLeft: `1.5px dashed ${COLORS.sageBorder}`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '14px 10px', gap: 4,
      }}>
        <div style={{ position: 'absolute', top: -9, left: -9, width: 18, height: 18, borderRadius: '50%', background: COLORS.bg }} />
        <div style={{ position: 'absolute', bottom: -9, left: -9, width: 18, height: 18, borderRadius: '50%', background: COLORS.bg }} />
        <span style={{ fontSize: 9.5, letterSpacing: 1, textTransform: 'uppercase', color: COLORS.teal, fontFamily: "'Inter', sans-serif", fontWeight: 600 }}>
          Protocolo
        </span>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 15, fontWeight: 700, color: COLORS.tealDark, letterSpacing: 0.5 }}>
          {report.protocolo}
        </span>
        {report.anexos && report.anexos.length > 0 && (
          <span style={{ fontSize: 11, color: COLORS.muted, fontFamily: "'Inter', sans-serif" }}>
            {report.anexos.length} anexo{report.anexos.length > 1 ? 's' : ''}
          </span>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('inicio');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmReport, setConfirmReport] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    tipo: '', local: '', data: '', envolvidos: '', descricao: '', anonimo: true,
  });
  const [attachments, setAttachments] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => { loadReports(); }, []);

  async function loadReports() {
    setLoading(true);
    try {
      const list = await storage.list('denuncia:');
      const items = [];
      if (list && list.keys) {
        for (const k of list.keys) {
          try {
            const res = await storage.get(k);
            if (res && res.value) items.push(JSON.parse(res.value));
          } catch (e) { /* skip corrupted entry */ }
        }
      }
      items.sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
      setReports(items);
    } catch (e) {
      console.error('Erro ao carregar denúncias', e);
    } finally {
      setLoading(false);
    }
  }

  function handleFiles(fileList) {
    const room = 6 - attachments.length;
    if (room <= 0) return;
    const files = Array.from(fileList).slice(0, room);
    files.forEach(file => {
      const id = Math.random().toString(36).slice(2);
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      if (isImage) {
        const reader = new FileReader();
        reader.onload = e => {
          setAttachments(prev => [...prev, {
            id, name: file.name, kind: 'imagem', size: file.size, preview: e.target.result,
          }]);
        };
        reader.readAsDataURL(file);
      } else {
        setAttachments(prev => [...prev, {
          id, name: file.name, kind: isVideo ? 'video' : 'arquivo', size: file.size, preview: null,
        }]);
      }
    });
  }

  function removeAttachment(id) {
    setAttachments(prev => prev.filter(a => a.id !== id));
  }

  function validate() {
    const e = {};
    if (!form.tipo) e.tipo = 'Selecione o tipo de ocorrência.';
    if (!form.descricao || form.descricao.trim().length < 10) e.descricao = 'Descreva com pelo menos 10 caracteres.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submitReport() {
    if (!validate()) return;
    setSubmitting(true);
    const protocolo = genProtocol();
    const report = {
      id: protocolo,
      protocolo,
      tipo: form.tipo,
      local: form.local.trim(),
      dataOcorrido: form.data,
      envolvidos: form.anonimo ? '' : form.envolvidos.trim(),
      descricao: form.descricao.trim(),
      anonimo: form.anonimo,
      anexos: attachments.map(a => ({ nome: a.name, tipo: a.kind, tamanho: a.size })),
      status: 'recebida',
      criadoEm: new Date().toISOString(),
    };
    try {
      await storage.set(`denuncia:${protocolo}`, JSON.stringify(report));
    } catch (e) {
      console.error('Erro ao salvar denúncia', e);
    }
    if (GA_WEB_APP_URL && !GA_WEB_APP_URL.startsWith('COLE_AQUI')) {
      try {
        await fetch(GA_WEB_APP_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify(report),
        });
      } catch (e) {
        console.error('Erro ao enviar para a planilha', e);
      }
    }
    setReports(prev => [report, ...prev]);
    setConfirmReport(report);
    setForm({ tipo: '', local: '', data: '', envolvidos: '', descricao: '', anonimo: true });
    setAttachments([]);
    setErrors({});
    setSubmitting(false);
  }

  const NAV = [
    { id: 'inicio', label: 'Início', Icon: Home },
    { id: 'nova', label: 'Nova denúncia', Icon: FileText },
    { id: 'minhas', label: 'Minhas denúncias', Icon: ClipboardList },
    { id: 'apoio', label: 'Apoio', Icon: LifeBuoy },
  ];

  return (
    <div style={{
      minHeight: '100vh', background: COLORS.bg, fontFamily: "'Inter', sans-serif",
      color: COLORS.ink, paddingBottom: 48,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;700&display=swap');
        * { box-sizing: border-box; }
        button { font-family: inherit; cursor: pointer; }
        input, select, textarea { font-family: inherit; }
        input:focus, select:focus, textarea:focus, button:focus-visible {
          outline: 2px solid ${COLORS.teal}; outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
        .abrigo-tab { transition: background 0.15s ease, color 0.15s ease; }
        .abrigo-card { transition: border-color 0.15s ease; }
      `}</style>

      {/* Header */}
      <header style={{
        background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`,
        padding: '18px 24px',
      }}>
        <div style={{ maxWidth: 880, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12, background: COLORS.teal,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Shield size={20} color="#fff" strokeWidth={2} />
            </div>
            <div>
              <p style={{ margin: 0, fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 700, lineHeight: 1.1 }}>Abrigo</p>
              <p style={{ margin: 0, fontSize: 12.5, color: COLORS.muted }}>Canal de apoio contra o bullying</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: COLORS.muted }}>
            <Lock size={13} />
            Ambiente confidencial
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div style={{ maxWidth: 880, margin: '20px auto 0', padding: '0 24px' }}>
        <nav style={{
          display: 'flex', gap: 4, background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 14, padding: 5, flexWrap: 'wrap',
        }}>
          {NAV.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                className="abrigo-tab"
                onClick={() => { setTab(id); setConfirmReport(null); }}
                style={{
                  flex: '1 1 140px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  padding: '10px 14px', borderRadius: 10, border: 'none',
                  background: active ? COLORS.teal : 'transparent',
                  color: active ? '#fff' : COLORS.inkSoft,
                  fontSize: 13.5, fontWeight: 600,
                }}
              >
                <Icon size={15} />
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      <main style={{ maxWidth: 880, margin: '0 auto', padding: '28px 24px 0' }}>

        {tab === 'inicio' && (
          <Inicio setTab={setTab} reports={reports} />
        )}

        {tab === 'nova' && !confirmReport && (
          <NovaDenuncia
            form={form} setForm={setForm} errors={errors}
            attachments={attachments} handleFiles={handleFiles} removeAttachment={removeAttachment}
            fileInputRef={fileInputRef} submitReport={submitReport} submitting={submitting}
          />
        )}

        {tab === 'nova' && confirmReport && (
          <Confirmacao report={confirmReport} setTab={setTab} setConfirmReport={setConfirmReport} />
        )}

        {tab === 'minhas' && (
          <MinhasDenuncias reports={reports} loading={loading} setTab={setTab} />
        )}

        {tab === 'apoio' && <Apoio />}

      </main>
    </div>
  );
}

function Inicio({ setTab, reports }) {
  const emAnalise = reports.filter(r => r.status === 'analise').length;
  const concluidas = reports.filter(r => r.status === 'concluida').length;
  return (
    <div>
      <section style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 20,
        padding: '40px 32px', marginBottom: 20,
      }}>
        <p style={{
          margin: '0 0 14px', fontFamily: "'Fraunces', serif", fontSize: 30, fontWeight: 700,
          lineHeight: 1.25, maxWidth: 520, color: COLORS.ink,
        }}>
          Você não precisa passar por isso sozinho.
        </p>
        <p style={{ margin: '0 0 24px', fontSize: 15, color: COLORS.inkSoft, maxWidth: 460, lineHeight: 1.6 }}>
          Registre uma denúncia de bullying com segurança, anexe fotos ou vídeos como provas e acompanhe cada etapa do seu caso.
        </p>
        <button
          onClick={() => setTab('nova')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: COLORS.coral, color: '#fff', border: 'none', borderRadius: 12,
            padding: '13px 22px', fontSize: 14.5, fontWeight: 700,
          }}
        >
          <FileText size={16} /> Fazer uma denúncia
        </button>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginBottom: 20 }}>
        <InfoCard Icon={EyeOff} title="Anonimato garantido" text="Você escolhe se quer se identificar. Por padrão, sua denúncia é anônima." />
        <InfoCard Icon={Camera} title="Anexe provas" text="Envie fotos e vídeos que ajudem a esclarecer o que aconteceu." />
        <InfoCard Icon={ClipboardList} title="Acompanhe o status" text="Cada denúncia recebe um protocolo para você acompanhar o andamento." />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard label="Denúncias registradas" value={reports.length} />
        <StatCard label="Em análise" value={emAnalise} />
        <StatCard label="Concluídas" value={concluidas} />
      </div>

      <div style={{
        display: 'flex', gap: 12, alignItems: 'flex-start', background: COLORS.coralBg,
        border: `1px solid #F0C4B3`, borderRadius: 14, padding: '16px 18px',
      }}>
        <AlertCircle size={18} color={COLORS.coralDark} style={{ flexShrink: 0, marginTop: 1 }} />
        <p style={{ margin: 0, fontSize: 13.5, color: COLORS.coralDark, lineHeight: 1.6 }}>
          Se você ou alguém está em perigo agora, procure imediatamente um adulto de confiança, a direção da escola ou ligue 190.
        </p>
      </div>
    </div>
  );
}

function InfoCard({ Icon, title, text }) {
  return (
    <div className="abrigo-card" style={{
      background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 18,
    }}>
      <div style={{
        width: 34, height: 34, borderRadius: 10, background: COLORS.sage,
        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12,
      }}>
        <Icon size={17} color={COLORS.teal} />
      </div>
      <p style={{ margin: '0 0 4px', fontSize: 14.5, fontWeight: 700, color: COLORS.ink }}>{title}</p>
      <p style={{ margin: 0, fontSize: 13, color: COLORS.muted, lineHeight: 1.55 }}>{text}</p>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div style={{ background: COLORS.sage, borderRadius: 14, padding: '16px 16px' }}>
      <p style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700, color: COLORS.tealDark, fontFamily: "'Fraunces', serif" }}>{value}</p>
      <p style={{ margin: 0, fontSize: 12, color: COLORS.teal, fontWeight: 600 }}>{label}</p>
    </div>
  );
}

function NovaDenuncia({ form, setForm, errors, attachments, handleFiles, removeAttachment, fileInputRef, submitReport, submitting }) {
  return (
    <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: '28px 28px 32px' }}>
      <p style={{ margin: '0 0 4px', fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700 }}>Nova denúncia</p>
      <p style={{ margin: '0 0 24px', fontSize: 13.5, color: COLORS.muted }}>
        Preencha o que puder. Nenhum campo além da descrição e do tipo é obrigatório.
      </p>

      {/* Anônimo toggle */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        background: COLORS.sage, borderRadius: 14, padding: '14px 16px', marginBottom: 22,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {form.anonimo ? <EyeOff size={17} color={COLORS.teal} /> : <Eye size={17} color={COLORS.teal} />}
          <div>
            <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: COLORS.tealDark }}>Denúncia anônima</p>
            <p style={{ margin: 0, fontSize: 12, color: COLORS.teal }}>Sua identidade não será registrada</p>
          </div>
        </div>
        <button
          role="switch"
          aria-checked={form.anonimo}
          onClick={() => setForm(f => ({ ...f, anonimo: !f.anonimo }))}
          style={{
            width: 44, height: 26, borderRadius: 999, border: 'none', flexShrink: 0,
            background: form.anonimo ? COLORS.teal : COLORS.border, position: 'relative',
          }}
        >
          <span style={{
            position: 'absolute', top: 3, left: form.anonimo ? 21 : 3, width: 20, height: 20,
            borderRadius: '50%', background: '#fff', transition: 'left 0.15s ease',
          }} />
        </button>
      </div>

      {/* Tipo */}
      <Field label="Tipo de ocorrência" error={errors.tipo}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 8 }}>
          {TYPES.map(t => {
            const active = form.tipo === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setForm(f => ({ ...f, tipo: t.id }))}
                style={{
                  textAlign: 'left', padding: '10px 12px', borderRadius: 12,
                  border: `1.5px solid ${active ? COLORS.teal : COLORS.border}`,
                  background: active ? COLORS.sage : '#fff',
                }}
              >
                <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: active ? COLORS.tealDark : COLORS.ink }}>{t.label}</p>
                <p style={{ margin: '2px 0 0', fontSize: 11.5, color: COLORS.muted }}>{t.hint}</p>
              </button>
            );
          })}
        </div>
      </Field>

      {!form.anonimo && (
        <Field label="Envolvidos (opcional)">
          <input
            type="text" value={form.envolvidos}
            onChange={e => setForm(f => ({ ...f, envolvidos: e.target.value }))}
            placeholder="Nomes de quem sofreu ou testemunhou"
            style={inputStyle}
          />
        </Field>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Field label="Local (opcional)">
          <div style={{ position: 'relative' }}>
            <MapPin size={15} color={COLORS.muted} style={{ position: 'absolute', left: 12, top: 12 }} />
            <input
              type="text" value={form.local}
              onChange={e => setForm(f => ({ ...f, local: e.target.value }))}
              placeholder="Ex: pátio, sala 4B"
              style={{ ...inputStyle, paddingLeft: 34 }}
            />
          </div>
        </Field>
        <Field label="Data do ocorrido (opcional)">
          <div style={{ position: 'relative' }}>
            <Calendar size={15} color={COLORS.muted} style={{ position: 'absolute', left: 12, top: 12 }} />
            <input
              type="date" value={form.data}
              onChange={e => setForm(f => ({ ...f, data: e.target.value }))}
              style={{ ...inputStyle, paddingLeft: 34 }}
            />
          </div>
        </Field>
      </div>

      <Field label="Descrição do ocorrido" error={errors.descricao}>
        <textarea
          rows={5} value={form.descricao}
          onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
          placeholder="Conte com suas palavras o que aconteceu, quando e como."
          style={{ ...inputStyle, resize: 'vertical', paddingTop: 10 }}
        />
        <p style={{ margin: '4px 0 0', fontSize: 11.5, color: COLORS.muted }}>{form.descricao.length} caracteres</p>
      </Field>

      {/* Anexos */}
      <Field label={`Fotos e vídeos (opcional) · ${attachments.length}/6`}>
        <input
          ref={fileInputRef} type="file" multiple accept="image/*,video/*"
          style={{ display: 'none' }}
          onChange={e => { handleFiles(e.target.files); e.target.value = ''; }}
        />
        <button
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
          disabled={attachments.length >= 6}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            width: '100%', border: `1.5px dashed ${COLORS.sageBorder}`, borderRadius: 14,
            padding: '18px', background: COLORS.sage, color: COLORS.teal, fontSize: 13.5, fontWeight: 600,
            opacity: attachments.length >= 6 ? 0.5 : 1,
          }}
        >
          <Upload size={16} /> Adicionar fotos ou vídeos
        </button>

        {attachments.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 10, marginTop: 12 }}>
            {attachments.map(a => (
              <div key={a.id} style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: `1px solid ${COLORS.border}` }}>
                {a.kind === 'imagem' ? (
                  <img src={a.preview} alt={a.name} style={{ width: '100%', height: 76, objectFit: 'cover', display: 'block' }} />
                ) : (
                  <div style={{ width: '100%', height: 76, background: COLORS.sage, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Video size={20} color={COLORS.teal} />
                  </div>
                )}
                <div style={{ padding: '5px 7px', background: '#fff' }}>
                  <p style={{ margin: 0, fontSize: 10.5, fontWeight: 600, color: COLORS.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name}</p>
                  <p style={{ margin: 0, fontSize: 10, color: COLORS.muted }}>{formatSize(a.size)}</p>
                </div>
                <button
                  onClick={() => removeAttachment(a.id)}
                  aria-label={`Remover ${a.name}`}
                  style={{
                    position: 'absolute', top: 5, right: 5, width: 20, height: 20, borderRadius: '50%',
                    background: 'rgba(28,43,42,0.65)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <X size={12} color="#fff" />
                </button>
              </div>
            ))}
          </div>
        )}
        <p style={{ display: 'flex', alignItems: 'center', gap: 5, margin: '10px 0 0', fontSize: 11.5, color: COLORS.muted }}>
          <Info size={12} /> Protótipo: os arquivos não são enviados a nenhum servidor, apenas seus dados (nome e tamanho) ficam salvos.
        </p>
      </Field>

      <button
        onClick={submitReport}
        disabled={submitting}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          width: '100%', marginTop: 6, padding: '14px', borderRadius: 12, border: 'none',
          background: COLORS.coral, color: '#fff', fontSize: 14.5, fontWeight: 700,
          opacity: submitting ? 0.7 : 1,
        }}
      >
        <Send size={16} /> {submitting ? 'Enviando...' : 'Enviar denúncia com segurança'}
      </button>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: COLORS.inkSoft, marginBottom: 7 }}>{label}</label>
      {children}
      {error && <p style={{ margin: '6px 0 0', fontSize: 12, color: COLORS.coralDark, fontWeight: 600 }}>{error}</p>}
    </div>
  );
}

const inputStyle = {
  width: '100%', border: `1.5px solid ${COLORS.border}`, borderRadius: 10,
  padding: '10px 12px', fontSize: 13.5, color: COLORS.ink, background: '#fff',
};

function Confirmacao({ report, setTab, setConfirmReport }) {
  return (
    <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: '36px 28px', textAlign: 'center' }}>
      <div style={{
        width: 56, height: 56, borderRadius: '50%', background: COLORS.greenBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px',
      }}>
        <CheckCircle2 size={26} color={COLORS.green} />
      </div>
      <p style={{ margin: '0 0 6px', fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700 }}>Denúncia recebida</p>
      <p style={{ margin: '0 0 26px', fontSize: 13.5, color: COLORS.muted, maxWidth: 380, marginLeft: 'auto', marginRight: 'auto' }}>
        Guarde o protocolo abaixo para acompanhar o andamento na aba Minhas denúncias.
      </p>

      <div style={{ maxWidth: 420, margin: '0 auto 26px' }}>
        <Ticket report={report} />
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={() => setTab('minhas')}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '11px 18px', borderRadius: 10, border: 'none', background: COLORS.teal, color: '#fff', fontSize: 13.5, fontWeight: 700 }}
        >
          Ver minhas denúncias <ChevronRight size={15} />
        </button>
        <button
          onClick={() => setConfirmReport(null)}
          style={{ padding: '11px 18px', borderRadius: 10, border: `1.5px solid ${COLORS.border}`, background: '#fff', color: COLORS.inkSoft, fontSize: 13.5, fontWeight: 700 }}
        >
          Fazer nova denúncia
        </button>
      </div>
    </div>
  );
}

function MinhasDenuncias({ reports, loading, setTab }) {
  if (loading) {
    return <p style={{ textAlign: 'center', color: COLORS.muted, fontSize: 13.5, padding: '40px 0' }}>Carregando suas denúncias...</p>;
  }
  if (reports.length === 0) {
    return (
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: '48px 28px', textAlign: 'center' }}>
        <ClipboardList size={30} color={COLORS.muted} style={{ marginBottom: 12 }} />
        <p style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700, fontFamily: "'Fraunces', serif" }}>Nenhuma denúncia registrada ainda</p>
        <p style={{ margin: '0 0 20px', fontSize: 13.5, color: COLORS.muted }}>Quando você enviar uma denúncia, ela aparece aqui com o protocolo e o status.</p>
        <button
          onClick={() => setTab('nova')}
          style={{ padding: '11px 20px', borderRadius: 10, border: 'none', background: COLORS.coral, color: '#fff', fontSize: 13.5, fontWeight: 700 }}
        >
          Fazer uma denúncia
        </button>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {reports.map(r => <Ticket key={r.id} report={r} />)}
    </div>
  );
}

function Apoio() {
  const contacts = [
    { name: 'Disque 100', desc: 'Denúncias de violações de direitos humanos, incluindo bullying', phone: '100', Icon: Phone },
    { name: 'CVV · Centro de Valorização da Vida', desc: 'Apoio emocional e escuta, 24 horas por dia', phone: '188', Icon: MessageCircle },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: '26px 26px' }}>
        <p style={{ margin: '0 0 6px', fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 700 }}>Você não está sozinho</p>
        <p style={{ margin: 0, fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 1.6 }}>
          Além de registrar uma denúncia por aqui, converse com um adulto de confiança: um professor, orientador, familiar ou a direção da escola. Contar para alguém é o primeiro passo para a situação mudar.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        {contacts.map(c => (
          <div key={c.name} className="abrigo-card" style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: COLORS.sage, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <c.Icon size={16} color={COLORS.teal} />
              </div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{c.name}</p>
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 12.5, color: COLORS.muted, lineHeight: 1.5 }}>{c.desc}</p>
            <p style={{ margin: 0, fontFamily: "'IBM Plex Mono', monospace", fontSize: 18, fontWeight: 700, color: COLORS.tealDark }}>{c.phone}</p>
          </div>
        ))}
      </div>

      <div style={{ background: COLORS.sage, borderRadius: 16, padding: '18px 20px' }}>
        <p style={{ margin: '0 0 8px', fontSize: 13.5, fontWeight: 700, color: COLORS.tealDark }}>O que fazer agora</p>
        <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: COLORS.inkSoft, lineHeight: 1.9 }}>
          <li>Registre o que aconteceu enquanto estiver fresco na memória.</li>
          <li>Guarde prints, fotos ou vídeos que sirvam de prova.</li>
          <li>Envie a denúncia pela aba Nova denúncia.</li>
          <li>Fale com um adulto de confiança sobre o ocorrido.</li>
          <li>Acompanhe o protocolo na aba Minhas denúncias.</li>
        </ol>
      </div>
    </div>
  );
}
