import React, { useState, useRef } from 'react';
import { 
  DatabaseBackup, 
  Download, 
  Upload, 
  ShieldCheck, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  RotateCcw, 
  Lock, 
  FileCode, 
  FileSpreadsheet,
  Trash2
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { BackupRecord } from '../../types/gestor';

export const BackupRecuperacaoView: React.FC = () => {
  const { 
    backups, 
    createBackup, 
    testRestoreSnapshot, 
    applyRestoreSnapshot, 
    resetAllDataToDefault,
    customers,
    paymentRecords,
    products,
    auditLogs,
    addToast 
  } = useGestor();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Restore Test State
  const [testResult, setTestResult] = useState<{ valid: boolean; summary: string; parsedData?: any } | null>(null);
  
  // Factory Reset Protection Modal
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetPin, setResetPin] = useState('');

  // Handle Export Full JSON
  const handleExportJSON = () => {
    const backup = createBackup('manual', 'Exportação completa manual realizada pelo operador');
    const blob = new Blob([backup.dataJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gestor_pro_backup_${new Date().toISOString().slice(0, 10)}_${Date.now().toString().slice(-4)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Handle Export CSV of Customers and Payments
  const handleExportCSV = () => {
    const csvHeader = 'ID_Cliente,Nome,Documento,Score,ComprasTotal,ValorTotalCompras\n';
    const csvRows = customers.map(c => 
      `"${c.id}","${c.name}","${c.document}",${c.internalScore},${c.totalPurchasesCount},${c.totalPurchasesValue}`
    ).join('\n');

    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gestor_pro_clientes_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    addToast('success', 'Planilha Exportada', 'Download do CSV concluído.');
  };

  // Handle File Upload for Restore Test
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const test = testRestoreSnapshot(content);
      setTestResult(test);
      if (test.valid) {
        addToast('success', 'Arquivo Válido', 'O teste de integridade foi aprovado.');
      } else {
        addToast('error', 'Arquivo Inválido', test.summary);
      }
    };
    reader.readAsText(file);
  };

  const handleApplyTestedRestore = () => {
    if (!testResult || !testResult.valid || !testResult.parsedData) return;
    const ok = applyRestoreSnapshot(testResult.parsedData);
    if (ok) {
      setTestResult(null);
    }
  };

  const handleConfirmReset = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = resetAllDataToDefault(resetPin);
    if (ok) {
      setShowResetModal(false);
      setResetPin('');
    }
  };

  const latestBackup = backups[0];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <DatabaseBackup className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Backup & Recuperação de Dados</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Exportação de segurança, restauração com teste de integridade prévio e histórico de snapshots.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg transition active:scale-95 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Fazer Backup Agora</span>
          </button>
        </div>
      </div>

      {/* Status of Last Backup Card */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">Proteção e Cópia Ativa</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                  Integridade Garantida
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {latestBackup 
                  ? `Última cópia realizada em ${new Date(latestBackup.timestamp).toLocaleString('pt-BR')}`
                  : 'Nenhum backup registrado recentemente.'}
              </p>
            </div>
          </div>

          {latestBackup && (
            <div className="text-right font-mono">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Checksum SHA-256</span>
              <span className="text-xs text-slate-300 font-bold">{latestBackup.checksum}</span>
            </div>
          )}
        </div>

        {/* Current Database Summary Numbers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Clientes Cadastrados</span>
            <strong className="text-sm font-bold text-white font-mono">{customers.length}</strong>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Registros Financeiros</span>
            <strong className="text-sm font-bold text-white font-mono">{paymentRecords.length}</strong>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Itens no Catálogo</span>
            <strong className="text-sm font-bold text-white font-mono">{products.length}</strong>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Eventos Auditados</span>
            <strong className="text-sm font-bold text-white font-mono">{auditLogs.length}</strong>
          </div>
        </div>
      </div>

      {/* Restore Simulator with Integrity Testing */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-sky-400" />
              Teste de Restauração & Validação Prévia
            </h3>
            <p className="text-xs text-slate-400">
              Carregue um arquivo JSON de backup. O sistema analisa a sintaxe e a integridade antes de qualquer alteração no banco.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white transition cursor-pointer shadow-md"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Selecionar Arquivo JSON</span>
          </button>
        </div>

        {/* Test Result Card */}
        {testResult && (
          <div className={`p-4 rounded-xl border space-y-3 ${
            testResult.valid 
              ? 'bg-emerald-950/30 border-emerald-700/60 text-emerald-200' 
              : 'bg-rose-950/30 border-rose-700/60 text-rose-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-xs">
                {testResult.valid ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                )}
                <span>{testResult.valid ? 'Teste de Integridade Aprovado' : 'Falha na Validação do Arquivo'}</span>
              </div>
              <span className="text-[10px] font-mono opacity-80">Proteção Ativa</span>
            </div>

            <p className="text-xs leading-relaxed">
              {testResult.summary}
            </p>

            {testResult.valid && (
              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] text-slate-300">
                  Pronto para aplicar? Uma cópia de segurança prévia será gravada na auditoria.
                </span>
                <button
                  onClick={handleApplyTestedRestore}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition"
                >
                  Confirmar e Aplicar Restauração
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Backup History Log */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Histórico de Cópias de Segurança ({backups.length})
        </h3>

        <div className="divide-y divide-slate-800">
          {backups.map(bkp => (
            <div key={bkp.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{new Date(bkp.timestamp).toLocaleString('pt-BR')}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                    {bkp.type === 'scheduled_auto' ? 'Automático' : 'Manual'}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {(bkp.sizeBytes / 1024).toFixed(1)} KB
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {bkp.notes || 'Snapshot do sistema'} • Checksum: <span className="font-mono">{bkp.checksum.slice(0, 16)}...</span>
                </p>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                <span>{bkp.recordsCount.clients} clientes</span>
                <span>•</span>
                <span>{bkp.recordsCount.products} produtos</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone: Factory Reset Protected with PIN */}
      <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-900/50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Proteção Contra Exclusão Acidental
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Redefinir dados para o padrão de demonstração requer confirmação de segurança PIN gerencial.
          </p>
        </div>

        <button
          onClick={() => setShowResetModal(true)}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 transition cursor-pointer"
        >
          Redefinir Dados de Fábrica
        </button>
      </div>

      {/* Factory Reset PIN Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-rose-700/60 p-6 text-slate-100 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
              Confirmar Redefinição
            </h3>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              Esta ação apagará as alterações locais e restaurará o banco para os valores originais. Digite o PIN <strong>1234</strong> para confirmar:
            </p>

            <form onSubmit={handleConfirmReset} className="space-y-4">
              <div>
                <input
                  type="password"
                  value={resetPin}
                  onChange={(e) => setResetPin(e.target.value)}
                  placeholder="Digite o PIN 1234..."
                  className="w-full text-center text-lg font-mono font-bold bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-hidden focus:border-rose-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white"
                >
                  Redefinir Tudo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
