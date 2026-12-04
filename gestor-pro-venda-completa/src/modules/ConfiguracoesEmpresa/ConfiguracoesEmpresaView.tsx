import React, { useState, useRef } from 'react';
import { 
  Building2, 
  Upload, 
  Image as ImageIcon, 
  Save, 
  MapPin, 
  Phone, 
  Mail, 
  FileText, 
  DollarSign, 
  Percent, 
  Sliders, 
  CheckCircle2, 
  RotateCcw, 
  ShieldCheck, 
  Trash2, 
  ExternalLink 
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { CompanySettings } from '../../types/gestor';

export const ConfiguracoesEmpresaView: React.FC = () => {
  const { companySettings, updateCompanySettings, addToast } = useGestor();

  // Local Form State
  const [formData, setFormData] = useState<CompanySettings>(companySettings);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Logo upload handler
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addToast('error', 'Formato Inválido', 'Selecione um arquivo de imagem (PNG, JPG, SVG ou WEBP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      addToast('error', 'Arquivo Muito Grande', 'O logotipo deve ter no máximo 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setFormData(prev => ({
        ...prev,
        logoUrl: dataUrl,
      }));
      addToast('success', 'Logotipo Carregado', 'Pré-visualização atualizada. Clique em Salvar para fixar.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setFormData(prev => ({
      ...prev,
      logoUrl: '',
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanySettings(formData);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Configurações da Empresa</h1>
              <p className="text-xs text-slate-400">
                Gerenciamento de dados cadastrais, logotipo corporativo, informações fiscais e regras globais do sistema.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-950/40 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Salvar Configurações</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* SECTION 1: Logotipo da Empresa & Identidade Visual */}
        <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-purple-400" />
              <span>Logotipo da Empresa & Identidade Visual</span>
            </h3>
            <span className="text-[11px] text-slate-400">Aparece nos relatórios PDF e cabeçalho</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
            {/* Logo Preview Box */}
            <div className="w-32 h-32 rounded-2xl bg-slate-900 border-2 border-dashed border-slate-700 flex items-center justify-center overflow-hidden shrink-0 relative group">
              {formData.logoUrl ? (
                <img
                  src={formData.logoUrl}
                  alt="Logotipo da Empresa"
                  className="w-full h-full object-contain p-2"
                />
              ) : (
                <div className="text-center p-3">
                  <Building2 className="w-8 h-8 text-slate-600 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-500 block">Sem Logotipo</span>
                </div>
              )}
            </div>

            {/* Upload & Management Controls */}
            <div className="flex-1 space-y-2 text-xs">
              <p className="font-semibold text-white">Carregar Imagem de Logotipo</p>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Recomendado: imagem transparente em formato PNG ou SVG, resolução mínima de 400x400px. Máximo 2 MB.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleLogoUpload}
                  accept="image/png, image/jpeg, image/webp, image/svg+xml"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition shadow-md cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Selecionar Arquivo</span>
                </button>

                {formData.logoUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-400 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remover Logo</span>
                  </button>
                )}
              </div>

              {/* URL Input alternative */}
              <div className="pt-2">
                <label className="block text-[11px] text-slate-400 mb-1">Ou cole uma URL direta da imagem:</label>
                <input
                  type="text"
                  value={formData.logoUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, logoUrl: e.target.value }))}
                  placeholder="https://exemplo.com/logo.png"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Dados Cadastrais & Contato */}
        <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span>Dados Cadastrais da Empresa</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Razão Social *</label>
              <input
                type="text"
                required
                value={formData.corporateName}
                onChange={(e) => setFormData(prev => ({ ...prev, corporateName: e.target.value }))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Nome Fantasia *</label>
              <input
                type="text"
                required
                value={formData.tradeName}
                onChange={(e) => setFormData(prev => ({ ...prev, tradeName: e.target.value }))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">CNPJ</label>
              <input
                type="text"
                value={formData.documentCnpj}
                onChange={(e) => setFormData(prev => ({ ...prev, documentCnpj: e.target.value }))}
                placeholder="00.000.000/0001-00"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Inscrição Estadual (IE)</label>
              <input
                type="text"
                value={formData.stateRegistration}
                onChange={(e) => setFormData(prev => ({ ...prev, stateRegistration: e.target.value }))}
                placeholder="Isento ou número estadual"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Telefone Principal</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="(41) 3333-3333"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">WhatsApp Comercial</label>
              <input
                type="text"
                value={formData.whatsapp}
                onChange={(e) => setFormData(prev => ({ ...prev, whatsapp: e.target.value }))}
                placeholder="(41) 99999-9999"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">E-mail Corporativo</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="contato@empresa.com.br"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Website Oficial</label>
              <input
                type="text"
                value={formData.website || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                placeholder="https://suaempresa.com.br"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: Endereço Completo */}
        <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-sky-400" />
            <span>Endereço da Sede</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">Logradouro (Rua / Av.)</label>
              <input
                type="text"
                value={formData.address?.street || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  address: { ...prev.address, street: e.target.value }
                }))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Número</label>
              <input
                type="text"
                value={formData.address?.number || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  address: { ...prev.address, number: e.target.value }
                }))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Complemento / Sala</label>
              <input
                type="text"
                value={formData.address?.complement || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  address: { ...prev.address, complement: e.target.value }
                }))}
                placeholder="Sala 402, Bloco B"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Bairro</label>
              <input
                type="text"
                value={formData.address?.neighborhood || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  address: { ...prev.address, neighborhood: e.target.value }
                }))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Cidade / UF</label>
              <input
                type="text"
                value={`${formData.address?.city || 'Curitiba'} - ${formData.address?.state || 'PR'}`}
                onChange={(e) => {
                  const parts = e.target.value.split('-');
                  setFormData(prev => ({
                    ...prev,
                    address: {
                      ...prev.address,
                      city: parts[0]?.trim() || 'Curitiba',
                      state: parts[1]?.trim() || 'PR'
                    }
                  }));
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: Informações Fiscais & Preferências Globais */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Fiscais */}
          <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Informações Fiscais & Tributárias</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Regime Tributário</label>
                <select
                  value={formData.taxInfo?.taxRegime || 'Simples Nacional'}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    taxInfo: { ...prev.taxInfo, taxRegime: e.target.value as any }
                  }))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Simples Nacional">Simples Nacional</option>
                  <option value="Lucro Presumido">Lucro Presumido</option>
                  <option value="Lucro Real">Lucro Real</option>
                  <option value="MEI">MEI (Microempreendedor Individual)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Alíquota Média Impostos (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.taxInfo?.averageTaxRate || 6.5}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      taxInfo: { ...prev.taxInfo, averageTaxRate: parseFloat(e.target.value) || 0 }
                    }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Inscrição Municipal</label>
                  <input
                    type="text"
                    value={formData.taxInfo?.municipalRegistration || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      taxInfo: { ...prev.taxInfo, municipalRegistration: e.target.value }
                    }))}
                    placeholder="Número municipal"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">CNAE Principal</label>
                <input
                  type="text"
                  value={formData.taxInfo?.cnaePrincipal || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    taxInfo: { ...prev.taxInfo, cnaePrincipal: e.target.value }
                  }))}
                  placeholder="Ex: 4322-3/02 Instalação e manutenção de sistemas centrais"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Preferências Globais */}
          <div className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-400" />
              <span>Regras Globais & Políticas do Sistema</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Estoque Mínimo Padrão</label>
                  <input
                    type="number"
                    value={formData.preferences?.defaultStockMinimum || 5}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      preferences: { ...prev.preferences, defaultStockMinimum: parseInt(e.target.value, 10) || 5 }
                    }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Alerta ao atingir esse saldo</span>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tolerância Caixa (R$)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formData.preferences?.cashToleranceAmount || 5}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      preferences: { ...prev.preferences, cashToleranceAmount: parseFloat(e.target.value) || 0 }
                    }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Diferença aceita sem bloqueio</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Juros de Mora (% a.m.)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.preferences?.defaultOverdueInterestRate || 1.0}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      preferences: { ...prev.preferences, defaultOverdueInterestRate: parseFloat(e.target.value) || 0 }
                    }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Multa por Atraso (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.preferences?.defaultOverduePenaltyRate || 2.0}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      preferences: { ...prev.preferences, defaultOverduePenaltyRate: parseFloat(e.target.value) || 0 }
                    }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Moeda Oficial</label>
                <input
                  type="text"
                  disabled
                  value="Real Brasileiro (BRL - R$)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-400 cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Save Button Bar */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-950/40 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Todas as Configurações</span>
          </button>
        </div>
      </form>
    </div>
  );
};
