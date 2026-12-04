import React, { useState } from 'react';
import { 
  LockKeyhole, 
  ShieldCheck, 
  FileText, 
  UserCheck, 
  AlertCircle, 
  CheckCircle2, 
  Fingerprint, 
  Database,
  ArrowRight
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';

interface IntegridadeViewProps {
  onOpenAuditTrail: () => void;
}

export const IntegridadeView: React.FC<IntegridadeViewProps> = ({ onOpenAuditTrail }) => {
  const { currentUser, auditLogs, addAuditLog, addToast } = useGestor();
  const [testTransactionId, setTestTransactionId] = useState('tx_sample_9841');
  const [testedIdempotencyResult, setTestedIdempotencyResult] = useState<string | null>(null);

  const simulateIdempotencyCheck = () => {
    // Check if ID already exists
    const exists = auditLogs.some(log => log.details.includes(testTransactionId));
    if (exists) {
      setTestedIdempotencyResult(`Bloqueio Anti-Duplicidade Ativo: A transação "${testTransactionId}" já foi processada anteriormente. Duplicata rejeitada.`);
      addToast('warning', 'Tentativa Bloqueada', 'A transação duplicada foi impedida pelo motor de idempotência.');
    } else {
      addAuditLog('FINANCEIRO', 'VALIDACAO_IDEMPOTENCIA', `Transação de teste registrada com ID único: ${testTransactionId}`);
      setTestedIdempotencyResult(`Transação "${testTransactionId}" validada e processada com sucesso. ID registrado na trilha de auditoria.`);
      addToast('success', 'Transação Aprovada', 'ID único verificado e registrado.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <LockKeyhole className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Governança, Integridade & Segurança</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Políticas ativas contra duplicidade, segregação de previsões vs realizados e controle de permissões.
          </p>
        </div>

        <button
          onClick={onOpenAuditTrail}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg transition active:scale-95 cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Ver Trilha de Auditoria ({auditLogs.length})</span>
        </button>
      </div>

      {/* 5 Core Integrity Principles Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        
        {/* Principle 1: Anti-duplication */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-400">
            <Fingerprint className="w-5 h-5" />
            <h3 className="font-bold text-sm text-white">Idempotência & Anti-Duplicidade</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Cada movimentação financeira, venda ou pagamento possui uma chave de idempotência exclusiva gerada na submissão. Duplos cliques ou reenvios de formulários são filtrados e descartados.
          </p>
          <span className="text-[11px] font-mono text-emerald-400 font-bold block pt-2 border-t border-slate-800">
            ✓ Status: Ativo em 100% das rotas
          </span>
        </div>

        {/* Principle 2: Audit Trail */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-purple-400">
            <ShieldCheck className="w-5 h-5" />
            <h3 className="font-bold text-sm text-white">Trilha de Auditoria Imutável</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Todas as aberturas de caixa, sangrias, cadastros de clientes e aprovações de crédito gravam o operador responsável, carimbo de tempo ISO-8601 e valores antes e depois da alteração.
          </p>
          <span className="text-[11px] font-mono text-purple-400 font-bold block pt-2 border-t border-slate-800">
            ✓ {auditLogs.length} eventos gravados e assinados
          </span>
        </div>

        {/* Principle 3: Role-Based Access Control */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-sky-400">
            <UserCheck className="w-5 h-5" />
            <h3 className="font-bold text-sm text-white">Hierarquia de Permissões</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Operadores de caixa não podem estornar lançamentos ou redefinir dados sem autorização gerencial. As tentativas não autorizadas são bloqueadas e registradas na auditoria.
          </p>
          <span className="text-[11px] font-mono text-sky-400 font-bold block pt-2 border-t border-slate-800">
            ✓ Seu Perfil Atual: {currentUser.role.toUpperCase()}
          </span>
        </div>

        {/* Principle 4: Segregation Realized vs Projected */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-amber-400">
            <AlertCircle className="w-5 h-5" />
            <h3 className="font-bold text-sm text-white">Segregação de Previsões</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Valores futuros ou projeções de fluxo de caixa são explicitamente rotulados com tags de "Projeção Estimada" e nunca são somados ao saldo líquido bancário ou físico da contabilidade.
          </p>
          <span className="text-[11px] font-mono text-amber-400 font-bold block pt-2 border-t border-slate-800">
            ✓ Cumpre rigor contábil internacional
          </span>
        </div>

        {/* Principle 5: Mathematical Validation */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-400">
            <Database className="w-5 h-5" />
            <h3 className="font-bold text-sm text-white">Validação Matemática Estrita</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            A soma das parcelas deve ser estritamente igual ao valor total da venda menos a entrada. Na conferência de caixa, qualquer diferença entre físico e sistema exige justificativa formal.
          </p>
          <span className="text-[11px] font-mono text-emerald-400 font-bold block pt-2 border-t border-slate-800">
            ✓ Conferência sem arredondamentos espúrios
          </span>
        </div>

      </div>

      {/* Interactive Idempotency Simulator */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div>
          <h3 className="text-sm font-bold text-white">Simulador do Motor de Idempotência</h3>
          <p className="text-xs text-slate-400">
            Teste como o sistema reage ao receber um ID de transação repetido. Clique duas vezes no botão para simular uma submissão duplicada.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={testTransactionId}
            onChange={(e) => setTestTransactionId(e.target.value)}
            className="text-xs bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono w-64"
          />

          <button
            onClick={simulateIdempotencyCheck}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white transition cursor-pointer shadow-md"
          >
            Executar Submissão
          </button>
        </div>

        {testedIdempotencyResult && (
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
            {testedIdempotencyResult}
          </div>
        )}
      </div>

    </div>
  );
};
