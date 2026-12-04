import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  KeyRound, 
  ArrowRight, 
  UserCheck, 
  UserPlus, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles,
  ShieldAlert,
  Building2,
  ChevronRight,
  Eye,
  EyeOff
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { UserRole } from '../../types/gestor';

interface LoginScreenProps {
  onOpenAuthorizationModal?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onOpenAuthorizationModal }) => {
  const { login, requestAccess, allUsers, pendingUsersCount } = useGestor();

  const [mode, setMode] = useState<'login' | 'request'>('login');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Request Access form state
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqPassword, setReqPassword] = useState('');
  const [reqDepartment, setReqDepartment] = useState('Vendas & Comercial');
  const [reqNotes, setReqNotes] = useState('');
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginEmail.trim()) {
      setLoginError('Por favor, informe seu e-mail corporativo.');
      return;
    }

    const res = login(loginEmail.trim(), loginPassword);
    if (!res.success) {
      setLoginError(res.message);
    }
  };

  const handleQuickLogin = (email: string) => {
    setLoginEmail(email);
    setLoginPassword('admin');
    setLoginError(null);
    const res = login(email, 'admin');
    if (!res.success) {
      // try without pass or with 123
      const res2 = login(email, '123');
      if (!res2.success) {
        setLoginError(res2.message);
      }
    }
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError(null);

    if (!reqName.trim() || !reqEmail.trim()) {
      setRequestError('Nome e E-mail são obrigatórios.');
      return;
    }

    const res = requestAccess(
      reqName.trim(),
      reqEmail.trim(),
      reqPassword || '123',
      reqDepartment,
      reqNotes.trim()
    );

    if (res.success) {
      setRequestSubmitted(true);
    } else {
      setRequestError(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 selection:bg-emerald-500 selection:text-white relative overflow-hidden">
      
      {/* Background ambient decorative glows */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="w-full max-w-md relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-sky-500 p-0.5 shadow-xl shadow-emerald-950/60 mb-2">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            </div>
          </div>
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white">GESTOR</h1>
            <span className="text-xs font-black px-2 py-0.5 rounded bg-emerald-500 text-slate-950 tracking-wider">
              PRO
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Sistema de Gestão Comercial, Financeira & Controle de Acessos
          </p>
        </div>

        {/* Card Box */}
        <div className="rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-5 backdrop-blur-md">
          
          {/* Tabs: Entrar vs Solicitar Acesso */}
          <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800">
            <button
              onClick={() => { setMode('login'); setLoginError(null); setRequestSubmitted(false); }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                mode === 'login' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Entrar no Sistema</span>
            </button>

            <button
              onClick={() => { setMode('request'); setRequestError(null); setRequestSubmitted(false); }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                mode === 'request' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Solicitar Acesso</span>
            </button>
          </div>

          {/* TAB 1: LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              
              {loginError && (
                <div className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-800 text-xs text-rose-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <span className="block font-bold">Falha no Acesso:</span>
                    {loginError}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-300">E-mail Corporativo</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="seu.email@empresa.com.br"
                    className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-hidden focus:border-emerald-500"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-300">Senha de Acesso</label>
                  <span className="text-[11px] text-slate-500">Padrão demo: admin / 123</span>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-9 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-hidden focus:border-emerald-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 font-bold text-xs text-white transition shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <span>Acessar o Gestor Pro</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Quick Profile Shortcuts for Testing */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span>Acesso Rápido de Demonstração:</span>
                  <span className="text-emerald-400">1-clique</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('engenharia.megaair@gmail.com')}
                    className="p-2 rounded-xl bg-slate-950 border border-purple-800/40 hover:border-purple-500 text-left transition cursor-pointer text-slate-300 hover:text-white"
                  >
                    <span className="font-bold text-purple-300 block">👑 Diretor Master</span>
                    <span className="text-[10px] text-slate-500 truncate block">engenharia.megaair@...</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickLogin('carlos.diretoria@gestorpro.com.br')}
                    className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-left transition cursor-pointer text-slate-300 hover:text-white"
                  >
                    <span className="font-bold text-white block">👔 Admin Geral</span>
                    <span className="text-[10px] text-slate-500 truncate block">carlos.diretoria@...</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickLogin('mariana.financeiro@gestorpro.com.br')}
                    className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-left transition cursor-pointer text-slate-300 hover:text-white"
                  >
                    <span className="font-bold text-white block">💼 Gerente Financeiro</span>
                    <span className="text-[10px] text-slate-500 truncate block">mariana.financeiro@...</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickLogin('lucas.caixa@gestorpro.com.br')}
                    className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-left transition cursor-pointer text-slate-300 hover:text-white"
                  >
                    <span className="font-bold text-white block">🏪 Operador PDV</span>
                    <span className="text-[10px] text-slate-500 truncate block">lucas.caixa@...</span>
                  </button>
                </div>

                {/* Test button for pending user */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('rodrigo.vendas@empresa.com.br')}
                    className="w-full p-2 rounded-xl bg-amber-950/30 border border-amber-800/40 hover:border-amber-600 text-left transition cursor-pointer text-amber-200 text-[11px] flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold block">⏳ Testar Login com Usuário Pendente</span>
                      <span className="text-[10px] text-amber-400/80">rodrigo.vendas@empresa.com.br (Simula bloqueio por falta de autorização)</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-amber-400" />
                  </button>
                </div>

              </div>
            </form>
          )}

          {/* TAB 2: REQUEST ACCESS FORM */}
          {mode === 'request' && (
            requestSubmitted ? (
              <div className="p-6 text-center rounded-2xl bg-slate-950 border border-emerald-500/40 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-base font-bold text-white">Solicitação de Acesso Enviada!</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Seus dados foram cadastrados com sucesso. O Administrador do sistema foi notificado e decidirá se <strong>autoriza ou não</strong> o seu acesso ao Gestor Pro.
                </p>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 text-left space-y-1">
                  <p><strong>Nome:</strong> {reqName}</p>
                  <p><strong>E-mail:</strong> {reqEmail}</p>
                  <p><strong>Setor:</strong> {reqDepartment}</p>
                  <p><strong>Status:</strong> <span className="text-amber-400 font-bold">Pendente de Autorização Manual</span></p>
                </div>
                <button
                  onClick={() => {
                    setMode('login');
                    setRequestSubmitted(false);
                    setLoginEmail(reqEmail);
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer"
                >
                  Voltar para Tela de Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-3.5">
                {requestError && (
                  <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-800 text-xs text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{requestError}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Nome Completo *</label>
                  <input
                    type="text"
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    placeholder="Ex: Amanda Ribeiro"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-hidden focus:border-purple-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">E-mail Corporativo *</label>
                  <input
                    type="email"
                    value={reqEmail}
                    onChange={(e) => setReqEmail(e.target.value)}
                    placeholder="amanda@empresa.com.br"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-hidden focus:border-purple-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300">Setor / Função</label>
                    <select
                      value={reqDepartment}
                      onChange={(e) => setReqDepartment(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-hidden focus:border-purple-500"
                    >
                      <option value="Vendas & Comercial">Vendas & Comercial</option>
                      <option value="Caixa & Atendimento">Caixa & Atendimento</option>
                      <option value="Financeiro & Cobrança">Financeiro & Cobrança</option>
                      <option value="Estoque & Depósito">Estoque & Depósito</option>
                      <option value="Gerência & Operações">Gerência & Operações</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300">Senha Desejada</label>
                    <input
                      type="password"
                      value={reqPassword}
                      onChange={(e) => setReqPassword(e.target.value)}
                      placeholder="Mínimo 4 caracteres"
                      className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-hidden focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Justificativa / Motivo do Acesso</label>
                  <textarea
                    rows={2}
                    value={reqNotes}
                    onChange={(e) => setReqNotes(e.target.value)}
                    placeholder="Ex: Contratado como vendedor externo, preciso lançar vendas parceladas."
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-hidden focus:border-purple-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs text-white transition shadow-lg shadow-purple-950/50 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Enviar Solicitação para o Administrador</span>
                </button>
              </form>
            )
          )}

        </div>

        {/* Admin Quick Authorization Hub Trigger */}
        {onOpenAuthorizationModal && (
          <div className="text-center pt-1">
            <button
              onClick={onOpenAuthorizationModal}
              className="text-xs text-slate-400 hover:text-amber-400 transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Painel de Aprovações do Administrador ({pendingUsersCount} pendente{pendingUsersCount !== 1 ? 's' : ''})</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
