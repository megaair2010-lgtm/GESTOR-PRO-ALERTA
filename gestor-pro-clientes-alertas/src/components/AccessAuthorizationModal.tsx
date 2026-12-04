import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  UserCheck, 
  UserX, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Lock, 
  Unlock, 
  ShieldAlert, 
  UserPlus, 
  Users,
  Search,
  Building2,
  Calendar,
  FileText
} from 'lucide-react';
import { useGestor } from '../context/GestorContext';
import { UserProfile, UserRole } from '../types/gestor';

interface AccessAuthorizationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccessAuthorizationModal: React.FC<AccessAuthorizationModalProps> = ({ isOpen, onClose }) => {
  const { allUsers, authorizeUser, toggleUserBlock, checkPermission, currentUser } = useGestor();
  
  const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'blocked'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pending approvals state: role selection map per user
  const [selectedRoles, setSelectedRoles] = useState<Record<string, UserRole>>({});
  const [actionNotes, setActionNotes] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const pendingUsers = allUsers.filter(u => u.status === 'pending_approval');
  const activeUsers = allUsers.filter(u => u.status === 'active');
  const blockedOrRejectedUsers = allUsers.filter(u => u.status === 'blocked' || u.status === 'rejected');

  const filteredUsers = (
    activeTab === 'pending' ? pendingUsers :
    activeTab === 'active' ? activeUsers :
    blockedOrRejectedUsers
  ).filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.department && u.department.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleApprove = (user: UserProfile) => {
    if (!checkPermission('admin', 'Autorizar Acesso de Usuário')) return;
    const roleToAssign = selectedRoles[user.id] || user.role || 'operator';
    const notes = actionNotes[user.id] || 'Autorizado pelo Administrador';
    authorizeUser(user.id, roleToAssign, true, notes);
  };

  const handleReject = (user: UserProfile) => {
    if (!checkPermission('admin', 'Recusar Acesso de Usuário')) return;
    const notes = actionNotes[user.id] || 'Recusado pelo Administrador';
    authorizeUser(user.id, user.role, false, notes);
  };

  const handleToggleBlock = (userId: string) => {
    if (!checkPermission('admin', 'Bloquear / Desbloquear Usuário')) return;
    toggleUserBlock(userId);
  };

  const roleLabels: Record<UserRole, { label: string; color: string }> = {
    admin: { label: 'Administrador Master', color: 'bg-purple-950/80 text-purple-300 border-purple-800' },
    manager: { label: 'Gerente Financeiro/Comercial', color: 'bg-sky-950/80 text-sky-300 border-sky-800' },
    operator: { label: 'Operador / PDV', color: 'bg-emerald-950/80 text-emerald-300 border-emerald-800' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl text-slate-100 flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-purple-950/40">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Central de Autorizações de Acesso</h2>
                {pendingUsers.length > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 animate-pulse">
                    {pendingUsers.length} pendente(s)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Você decide quem pode acessar o Gestor Pro, definindo o nível de permissão ou bloqueando acessos.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs & Search */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('pending')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'pending'
                  ? 'bg-amber-600 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Pendentes ({pendingUsers.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('active')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'active'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Ativos ({activeUsers.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('blocked')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'blocked'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserX className="w-3.5 h-3.5" />
              <span>Recusados / Bloqueados ({blockedOrRejectedUsers.length})</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome, e-mail ou setor..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-hidden focus:border-purple-500"
            />
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          
          {/* TAB 1: PENDING APPROVALS */}
          {activeTab === 'pending' && (
            pendingUsers.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-slate-950/50 border border-slate-800 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-sm font-bold text-white">Nenhuma solicitação pendente no momento</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Todos os acessos foram devidamente autorizados ou recusados. Novos pedidos aparecerão aqui imediatamente.
                </p>
              </div>
            ) : (
              filteredUsers.map(user => {
                const assignedRole = selectedRoles[user.id] || user.role || 'operator';

                return (
                  <div
                    key={user.id}
                    className="p-4 rounded-2xl bg-slate-950/80 border border-amber-500/40 shadow-lg space-y-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center font-bold text-amber-400 text-sm">
                          {user.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-white">{user.name}</h3>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800/80">
                              Aguardando Sua Autorização
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-1">
                            {user.department && (
                              <span className="flex items-center gap-1">
                                <Building2 className="w-3 h-3 text-sky-400" /> {user.department}
                              </span>
                            )}
                            {user.requestedAt && (
                              <span className="flex items-center gap-1 font-mono">
                                <Clock className="w-3 h-3 text-amber-400" /> Solicitado em: {user.requestedAt}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400">Atribuir Perfil:</span>
                        <select
                          value={assignedRole}
                          onChange={(e) => setSelectedRoles(prev => ({ ...prev, [user.id]: e.target.value as UserRole }))}
                          className="text-xs bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-white font-medium focus:outline-hidden focus:border-emerald-500 cursor-pointer"
                        >
                          <option value="operator">Operador / PDV</option>
                          <option value="manager">Gerente</option>
                          <option value="admin">Administrador</option>
                        </select>
                      </div>
                    </div>

                    {user.notes && (
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
                        <span className="font-bold text-slate-400 block text-[10px] uppercase">Motivo / Mensagem do Solicitante:</span>
                        <p className="italic mt-0.5">"{user.notes}"</p>
                      </div>
                    )}

                    {/* Action Buttons: Authorize vs Reject */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                      <span className="text-[11px] text-slate-400">
                        Ao autorizar, o usuário poderá fazer login imediatamente com a senha cadastrada.
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleReject(user)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 transition cursor-pointer"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Recusar Acesso</span>
                        </button>

                        <button
                          onClick={() => handleApprove(user)}
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-md shadow-emerald-950/40 cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Autorizar Acesso</span>
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })
            )
          )}

          {/* TAB 2: ACTIVE USERS */}
          {activeTab === 'active' && (
            <div className="space-y-2.5">
              {filteredUsers.map(user => {
                const isCurrent = user.id === currentUser.id;
                const roleInfo = roleLabels[user.role] || roleLabels.operator;

                return (
                  <div
                    key={user.id}
                    className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-wrap items-center justify-between gap-3 hover:border-slate-700 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-bold text-emerald-400 text-xs">
                        {user.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">{user.name}</h4>
                          {isCurrent && (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-sky-950 text-sky-400 border border-sky-800">
                              Você (Sessão Atual)
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">{user.email} • {user.department || 'Operação'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${roleInfo.color}`}>
                        {roleInfo.label}
                      </span>

                      {!isCurrent && (
                        <button
                          onClick={() => handleToggleBlock(user.id)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-900 border border-slate-800 text-rose-400 hover:bg-rose-950 hover:border-rose-800 transition cursor-pointer"
                          title="Bloquear usuário temporariamente"
                        >
                          <Lock className="w-3 h-3" />
                          <span>Bloquear</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: BLOCKED OR REJECTED USERS */}
          {activeTab === 'blocked' && (
            blockedOrRejectedUsers.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Nenhum usuário bloqueado ou com acesso recusado.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredUsers.map(user => (
                  <div
                    key={user.id}
                    className="p-3.5 rounded-2xl bg-rose-950/20 border border-rose-900/40 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{user.name}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
                          {user.status === 'blocked' ? 'Bloqueado' : 'Acesso Recusado'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{user.email} • {user.department || 'Geral'}</p>
                      {user.notes && <p className="text-[11px] text-slate-500 italic mt-0.5">"{user.notes}"</p>}
                    </div>

                    <button
                      onClick={() => {
                        authorizeUser(user.id, user.role || 'operator', true, 'Acesso liberado novamente pelo administrador');
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition cursor-pointer shadow-sm"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Reautorizar Acesso</span>
                    </button>
                  </div>
                ))}
              </div>
            )
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400">
          <span>Trilha de auditoria ativa: todas as autorizações e bloqueios são registrados de forma indelével.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
