import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Package, 
  Search, 
  Plus, 
  ArrowDownLeft, 
  ArrowUpRight, 
  SlidersHorizontal, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  Edit3, 
  ScanBarcode, 
  History, 
  Boxes, 
  DollarSign, 
  TrendingUp, 
  Layers, 
  X, 
  Camera, 
  Volume2, 
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';
import { useGestor } from '../../context/GestorContext';
import { Product, StockMovement } from '../../types/gestor';

export const GestaoEstoqueView: React.FC = () => {
  const { 
    products, 
    stockMovements, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    updateProductStock, 
    findProductByBarcode, 
    currentUser, 
    addToast 
  } = useGestor();

  // Active view tab: Catalog or Movement History
  const [activeTab, setActiveTab] = useState<'catalog' | 'history'>('catalog');

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'normal' | 'low' | 'zero'>('ALL');

  // Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [selectedProductForMovement, setSelectedProductForMovement] = useState<Product | null>(null);
  const [movementType, setMovementType] = useState<'in' | 'out' | 'adjust'>('in');
  const [movementQuantity, setMovementQuantity] = useState('1');
  const [movementReason, setMovementReason] = useState('');

  // Barcode Scanner Modal
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannedCode, setScannedCode] = useState('');
  const [scannerFeedback, setScannerFeedback] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  // Form State for Product Create / Edit
  const [productForm, setProductForm] = useState({
    barcode: '',
    name: '',
    category: 'Geral',
    costPrice: '50.00',
    salePrice: '90.00',
    stockCurrent: '10',
    stockMinimum: '5',
    unit: 'UN',
    location: 'Depósito Principal',
  });

  const categories = useMemo(() => {
    const set = new Set(products.map(p => p.category));
    return ['ALL', ...Array.from(set)];
  }, [products]);

  // Audio Beep generator via Web Audio API
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // 880 Hz standard scanner beep
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {
      // AudioContext unavailable or blocked
    }
  };

  const handleOpenCreateProduct = () => {
    const randomBarcode = `789${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    setProductForm({
      barcode: randomBarcode,
      name: '',
      category: 'Geral',
      costPrice: '50.00',
      salePrice: '90.00',
      stockCurrent: '10',
      stockMinimum: '5',
      unit: 'UN',
      location: 'Depósito Principal',
    });
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      barcode: prod.barcode,
      name: prod.name,
      category: prod.category,
      costPrice: prod.costPrice.toString(),
      salePrice: prod.salePrice.toString(),
      stockCurrent: prod.stockCurrent.toString(),
      stockMinimum: prod.stockMinimum.toString(),
      unit: prod.unit || 'UN',
      location: prod.location || 'Depósito Principal',
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      addToast('error', 'Nome Obrigatório', 'Informe o nome do produto.');
      return;
    }

    const cost = parseFloat(productForm.costPrice) || 0;
    const sale = parseFloat(productForm.salePrice) || 0;
    const current = parseInt(productForm.stockCurrent, 10) || 0;
    const minimum = parseInt(productForm.stockMinimum, 10) || 0;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        barcode: productForm.barcode,
        name: productForm.name,
        category: productForm.category,
        costPrice: cost,
        salePrice: sale,
        stockCurrent: current,
        stockMinimum: minimum,
        unit: productForm.unit,
        location: productForm.location,
      });
      setIsProductModalOpen(false);
      setEditingProduct(null);
    } else {
      addProduct({
        barcode: productForm.barcode || `789${Date.now()}`,
        name: productForm.name,
        category: productForm.category,
        costPrice: cost,
        salePrice: sale,
        stockCurrent: current,
        stockMinimum: minimum,
        unit: productForm.unit,
        location: productForm.location,
      });
      setIsProductModalOpen(false);
    }
  };

  const handleDeleteProduct = (prod: Product) => {
    if (window.confirm(`Tem certeza que deseja excluir o produto "${prod.name}"?`)) {
      deleteProduct(prod.id);
    }
  };

  // Open Movement modal for a specific product
  const handleOpenMovement = (prod: Product, defaultType: 'in' | 'out' | 'adjust' = 'in') => {
    setSelectedProductForMovement(prod);
    setMovementType(defaultType);
    setMovementQuantity('1');
    setMovementReason(defaultType === 'in' ? 'Reposição de estoque / Compra' : defaultType === 'out' ? 'Saída manual / Venda avulsa' : 'Ajuste de inventário');
    setIsMovementModalOpen(true);
  };

  const handleConfirmMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductForMovement) return;

    const qty = parseInt(movementQuantity, 10);
    if (!qty || qty <= 0) {
      addToast('error', 'Quantidade Inválida', 'Informe uma quantidade positiva.');
      return;
    }

    let delta = qty;
    if (movementType === 'out') {
      delta = -qty;
    } else if (movementType === 'adjust') {
      // Delta to reach exact target
      delta = qty - selectedProductForMovement.stockCurrent;
    }

    const success = updateProductStock(
      selectedProductForMovement.id,
      delta,
      movementReason || `Movimentação de ${movementType === 'in' ? 'Entrada' : movementType === 'out' ? 'Saída' : 'Ajuste'}`
    );

    if (success) {
      playBeep();
      setIsMovementModalOpen(false);
    }
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const q = searchTerm.toLowerCase();
      const matchesSearch = 
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.location && p.location.toLowerCase().includes(q));

      const matchesCat = categoryFilter === 'ALL' || p.category === categoryFilter;

      let matchesStatus = true;
      if (statusFilter === 'normal') matchesStatus = p.stockCurrent > p.stockMinimum;
      else if (statusFilter === 'low') matchesStatus = p.stockCurrent <= p.stockMinimum && p.stockCurrent > 0;
      else if (statusFilter === 'zero') matchesStatus = p.stockCurrent <= 0;

      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [products, searchTerm, categoryFilter, statusFilter]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const totalItems = products.length;
    const totalCostValue = products.reduce((acc, p) => acc + (p.costPrice * p.stockCurrent), 0);
    const totalSaleValue = products.reduce((acc, p) => acc + (p.salePrice * p.stockCurrent), 0);
    const potentialMargin = totalCostValue > 0 ? ((totalSaleValue - totalCostValue) / totalCostValue) * 100 : 0;
    const lowStockCount = products.filter(p => p.stockCurrent <= p.stockMinimum && p.stockCurrent > 0).length;
    const zeroStockCount = products.filter(p => p.stockCurrent <= 0).length;

    return {
      totalItems,
      totalCostValue,
      totalSaleValue,
      potentialMargin,
      lowStockCount,
      zeroStockCount,
      criticalTotal: lowStockCount + zeroStockCount,
    };
  }, [products]);

  // Camera Barcode Scanning logic
  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn('Camera not available, falling back to manual entry:', err);
      setIsCameraActive(false);
      setScannerFeedback('Câmera indisponível no navegador. Digite o código de barras abaixo.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const handleOpenScanner = () => {
    setScannedCode('');
    setScannerFeedback(null);
    setIsScannerOpen(true);
    startCamera();
  };

  const handleCloseScanner = () => {
    stopCamera();
    setIsScannerOpen(false);
  };

  const handleProcessBarcode = (code: string) => {
    const trimmed = code.trim();
    if (!trimmed) return;

    playBeep();
    const found = findProductByBarcode(trimmed);
    if (found) {
      setScannerFeedback(`Produto localizado: ${found.name} (Estoque: ${found.stockCurrent} ${found.unit || 'UN'})`);
      handleCloseScanner();
      handleOpenMovement(found, 'in');
    } else {
      setScannerFeedback(`Código ${trimmed} não cadastrado. Deseja cadastrar um novo produto?`);
      addToast('info', 'Código Não Encontrado', `O código ${trimmed} não consta no catálogo.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Produtos & Estoque</h1>
              <p className="text-xs text-slate-400">Controle de inventário, reposição, leitor de código de barras e auditoria de movimentações.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenScanner}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 text-xs font-bold transition border border-slate-700 cursor-pointer shadow-md"
            title="Escanear Código de Barras"
          >
            <ScanBarcode className="w-4 h-4" />
            <span className="hidden sm:inline">Escanear Barcode</span>
          </button>

          <button
            onClick={handleOpenCreateProduct}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-950/40 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Produto</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Itens no Catálogo</span>
            <Package className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-bold text-white">{metrics.totalItems}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">SKUs cadastrados</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Valor em Custo</span>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-lg font-bold text-slate-200">
            R$ {metrics.totalCostValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Patrimônio imobilizado</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Potencial Venda</span>
            <TrendingUp className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-lg font-bold text-sky-400">
            R$ {metrics.totalSaleValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">+{metrics.potentialMargin.toFixed(1)}% margem bruta</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Estoque Baixo</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-lg font-bold text-amber-400">{metrics.lowStockCount}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Atingiu nível mínimo</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Zerados / Críticos</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-lg font-bold text-rose-400">{metrics.zeroStockCount}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Risco de ruptura</div>
        </div>
      </div>

      {/* Tabs Switcher: Catálogo vs Histórico de Movimentações */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'catalog'
              ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Catálogo de Produtos ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'history'
              ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Histórico de Movimentações ({stockMovements.length})</span>
        </button>
      </div>

      {activeTab === 'catalog' ? (
        <>
          {/* Search & Filters */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nome, código EAN, categoria ou depósito..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
              >
                {categories.map(c => (
                  <option key={c} value={c}>
                    {c === 'ALL' ? 'Todas as Categorias' : c}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
              >
                <option value="ALL">Todos os Níveis</option>
                <option value="normal">Estoque Normal</option>
                <option value="low">Estoque Baixo (&le; Mínimo)</option>
                <option value="zero">Zerados / Esgotados</option>
              </select>
            </div>
          </div>

          {/* Products Table */}
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Código EAN</th>
                    <th className="py-3.5 px-4">Produto & Categoria</th>
                    <th className="py-3.5 px-3">Preço Custo</th>
                    <th className="py-3.5 px-3">Preço Venda</th>
                    <th className="py-3.5 px-3">Margem %</th>
                    <th className="py-3.5 px-4">Estoque Atual</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-4 text-right">Ações de Estoque</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-500">
                        <Package className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
                        <p className="text-sm font-medium text-slate-300">Nenhum produto cadastrado ou localizado</p>
                        <p className="text-xs text-slate-500 mt-0.5">Cadastre seu primeiro produto para iniciar o controle.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map(prod => {
                      const isZero = prod.stockCurrent <= 0;
                      const isLow = prod.stockCurrent <= prod.stockMinimum && !isZero;
                      const margin = prod.costPrice > 0 
                        ? Math.round(((prod.salePrice - prod.costPrice) / prod.costPrice) * 100) 
                        : 0;

                      return (
                        <tr key={prod.id} className="hover:bg-slate-800/40 transition">
                          <td className="py-3.5 px-4">
                            <span className="font-mono text-xs text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-lg">
                              {prod.barcode}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <div>
                              <span className="font-semibold text-white block">{prod.name}</span>
                              <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                                  {prod.category}
                                </span>
                                <span>{prod.location || 'Depósito'}</span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-slate-300">
                            R$ {prod.costPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </td>

                          <td className="py-3.5 px-3 font-semibold text-white">
                            R$ {prod.salePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </td>

                          <td className="py-3.5 px-3">
                            <span className={`font-semibold ${margin > 40 ? 'text-emerald-400' : 'text-amber-400'}`}>
                              +{margin}%
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-bold ${
                                isZero ? 'text-rose-400' : isLow ? 'text-amber-400' : 'text-emerald-400'
                              }`}>
                                {prod.stockCurrent} {prod.unit || 'UN'}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                (mín: {prod.stockMinimum})
                              </span>
                            </div>
                          </td>

                          <td className="py-3.5 px-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isZero 
                                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                : isLow 
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                isZero ? 'bg-rose-400' : isLow ? 'bg-amber-400' : 'bg-emerald-400'
                              }`} />
                              {isZero ? 'Esgotado' : isLow ? 'Estoque Baixo' : 'Normal'}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Quick Inflow */}
                              <button
                                onClick={() => handleOpenMovement(prod, 'in')}
                                className="p-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 transition cursor-pointer"
                                title="Registrar Entrada"
                              >
                                <ArrowDownLeft className="w-3.5 h-3.5" />
                              </button>

                              {/* Quick Outflow */}
                              <button
                                onClick={() => handleOpenMovement(prod, 'out')}
                                className="p-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/30 transition cursor-pointer"
                                title="Registrar Saída"
                              >
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>

                              {/* Edit Product */}
                              <button
                                onClick={() => handleOpenEditProduct(prod)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                                title="Editar Cadastro"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => handleDeleteProduct(prod)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                                title="Excluir Produto"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* History of Movements View */
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-400" />
                <span>Auditoria de Movimentações de Estoque</span>
              </h3>
              <p className="text-xs text-slate-400">Todas as entradas, saídas e ajustes manuais registrados no sistema.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Data & Hora</th>
                  <th className="py-3 px-4">Produto</th>
                  <th className="py-3 px-3">Tipo</th>
                  <th className="py-3 px-3">Qtd</th>
                  <th className="py-3 px-3">Saldo Anterior &rarr; Novo</th>
                  <th className="py-3 px-4">Motivo / Justificativa</th>
                  <th className="py-3 px-4 text-right">Operador</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stockMovements.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      Nenhuma movimentação de estoque registrada recentemente.
                    </td>
                  </tr>
                ) : (
                  stockMovements.map(mov => {
                    const isPositive = mov.type === 'in' || mov.quantity > 0;
                    return (
                      <tr key={mov.id} className="hover:bg-slate-800/40">
                        <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                          {new Date(mov.timestamp).toLocaleString('pt-BR')}
                        </td>
                        <td className="py-3 px-4 font-semibold text-white">
                          {mov.productName}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            mov.type === 'in' 
                              ? 'bg-emerald-500/20 text-emerald-400' 
                              : mov.type === 'out' 
                              ? 'bg-rose-500/20 text-rose-400' 
                              : 'bg-amber-500/20 text-amber-400'
                          }`}>
                            {mov.type === 'in' ? 'Entrada' : mov.type === 'out' ? 'Saída' : 'Ajuste'}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-bold text-white">
                          {isPositive ? `+${mov.quantity}` : `${mov.quantity}`}
                        </td>
                        <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                          {mov.previousStock} &rarr; <strong className="text-white">{mov.newStock}</strong>
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {mov.reason}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-400 font-medium">
                          {mov.operatorName}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: Create / Edit Product */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingProduct ? 'Editar Produto' : 'Novo Produto'}
                  </h3>
                  <p className="text-xs text-slate-400">Preencha os dados do item e parâmetros de estoque.</p>
                </div>
              </div>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Código de Barras (EAN-13)</label>
                  <input
                    type="text"
                    required
                    value={productForm.barcode}
                    onChange={(e) => setProductForm(prev => ({ ...prev, barcode: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Categoria</label>
                  <input
                    type="text"
                    value={productForm.category}
                    onChange={(e) => setProductForm(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="Ex: Peças, Acessórios, Cabos"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome do Produto *</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: Sensor de Temperatura Digital 12V"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Preço de Custo (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={productForm.costPrice}
                    onChange={(e) => setProductForm(prev => ({ ...prev, costPrice: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Preço de Venda (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={productForm.salePrice}
                    onChange={(e) => setProductForm(prev => ({ ...prev, salePrice: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
                <h4 className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Controle de Estoque & Localização</h4>
                
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Estoque Atual</label>
                    <input
                      type="number"
                      value={productForm.stockCurrent}
                      onChange={(e) => setProductForm(prev => ({ ...prev, stockCurrent: e.target.value }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Estoque Mínimo</label>
                    <input
                      type="number"
                      value={productForm.stockMinimum}
                      onChange={(e) => setProductForm(prev => ({ ...prev, stockMinimum: e.target.value }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Unidade</label>
                    <select
                      value={productForm.unit}
                      onChange={(e) => setProductForm(prev => ({ ...prev, unit: e.target.value }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="UN">UN (Unidade)</option>
                      <option value="CX">CX (Caixa)</option>
                      <option value="KG">KG (Quilo)</option>
                      <option value="M">M (Metro)</option>
                      <option value="L">L (Litro)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Localização Física no Depósito</label>
                  <input
                    type="text"
                    value={productForm.location}
                    onChange={(e) => setProductForm(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Ex: Prateleira B2, Gaveta 4"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950/40 cursor-pointer"
                >
                  {editingProduct ? 'Salvar Alterações' : 'Cadastrar Produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Stock Movement (Entrada / Saída / Ajuste) */}
      {isMovementModalOpen && selectedProductForMovement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-xl ${
                  movementType === 'in' ? 'bg-emerald-500/10 text-emerald-400' : movementType === 'out' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                  {movementType === 'in' ? <ArrowDownLeft className="w-5 h-5" /> : movementType === 'out' ? <ArrowUpRight className="w-5 h-5" /> : <SlidersHorizontal className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Movimentar Estoque</h3>
                  <p className="text-xs text-slate-400">{selectedProductForMovement.name}</p>
                </div>
              </div>
              <button
                onClick={() => setIsMovementModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmMovement} className="space-y-4 text-xs">
              {/* Type Switcher */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setMovementType('in')}
                  className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    movementType === 'in' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  + Entrada
                </button>
                <button
                  type="button"
                  onClick={() => setMovementType('out')}
                  className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    movementType === 'out' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  - Saída
                </button>
                <button
                  type="button"
                  onClick={() => setMovementType('adjust')}
                  className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    movementType === 'adjust' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Ajuste
                </button>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  {movementType === 'adjust' ? 'Novo Saldo Real em Estoque' : 'Quantidade a Movimentar'} ({selectedProductForMovement.unit || 'UN'}) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={movementQuantity}
                  onChange={(e) => setMovementQuantity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-base font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Live Preview of resulting stock */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Estoque Atual:</span>
                <span className="text-slate-300 font-semibold">{selectedProductForMovement.stockCurrent} {selectedProductForMovement.unit || 'UN'}</span>
                <span className="text-slate-500">&rarr;</span>
                <span className="text-slate-400">Novo Saldo Estimado:</span>
                <span className="font-bold text-emerald-400">
                  {movementType === 'in' 
                    ? selectedProductForMovement.stockCurrent + (parseInt(movementQuantity, 10) || 0)
                    : movementType === 'out'
                    ? Math.max(0, selectedProductForMovement.stockCurrent - (parseInt(movementQuantity, 10) || 0))
                    : (parseInt(movementQuantity, 10) || 0)} {selectedProductForMovement.unit || 'UN'}
                </span>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Motivo / Justificativa *</label>
                <input
                  type="text"
                  required
                  value={movementReason}
                  onChange={(e) => setMovementReason(e.target.value)}
                  placeholder="Ex: Compra NF 1042 / Perda em montagem / Inventário"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsMovementModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-md cursor-pointer ${
                    movementType === 'in' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/40' : movementType === 'out' ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-950/40' : 'bg-amber-600 hover:bg-amber-500'
                  }`}
                >
                  Confirmar Movimentação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Integrated Barcode Camera Scanner */}
      {isScannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ScanBarcode className="w-5 h-5 text-sky-400" />
                <h3 className="text-sm font-bold text-white">Leitor de Código de Barras</h3>
              </div>
              <button
                onClick={handleCloseScanner}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Camera Viewport or Mock Scanner Frame */}
            <div className="relative aspect-video bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-0.5 bg-rose-500 shadow-[0_0_12px_#f43f5e] animate-pulse pointer-events-none" />
              <div className="absolute top-2 left-2 text-[10px] text-white/70 bg-black/50 px-2 py-0.5 rounded backdrop-blur">
                Aponte para o código de barras
              </div>
            </div>

            {/* Quick manual entry or scan results */}
            <div className="space-y-2">
              <label className="block text-slate-300 text-xs font-semibold">
                Ou digite/leia o código com leitor USB:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  autoFocus
                  value={scannedCode}
                  onChange={(e) => setScannedCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleProcessBarcode(scannedCode);
                    }
                  }}
                  placeholder="Ex: 7891234567890"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  onClick={() => handleProcessBarcode(scannedCode)}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md cursor-pointer"
                >
                  Buscar
                </button>
              </div>

              {scannerFeedback && (
                <p className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl">
                  {scannerFeedback}
                </p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleCloseScanner}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Fechar Scanner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
