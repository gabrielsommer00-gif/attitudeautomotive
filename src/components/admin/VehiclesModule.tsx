import { useState, type FormEvent } from 'react';
import { AlertCircle, Car, Edit3, History, Plus, Search, X } from 'lucide-react';
import { repository } from '../../services/repository';
import {
  formatCurrencyBRL,
  formatPlate,
  isValidPlate,
  isValidVehicleYear,
} from '../../services/validation';
import type { DemoDatabaseState, Vehicle } from '../../types/domain';

interface VehiclesModuleProps {
  state: DemoDatabaseState;
  onRefresh: () => void;
}

export function VehiclesModule({ state, onRefresh }: VehiclesModuleProps) {
  const [search, setSearch] = useState('');
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [historyVehicleId, setHistoryVehicleId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form fields
  const [clientId, setClientId] = useState(state.clients[0]?.id || '');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [plate, setPlate] = useState('');
  const [color, setColor] = useState('');
  const [fuel, setFuel] = useState('Flex');
  const [mileage, setMileage] = useState('');

  const openCreateForm = () => {
    setEditingVehicle(null);
    setClientId(state.clients[0]?.id || '');
    setBrand('');
    setModel('');
    setYear('');
    setPlate('');
    setColor('');
    setFuel('Flex');
    setMileage('');
    setError(null);
    setShowForm(true);
  };

  const openEditForm = (v: Vehicle) => {
    setEditingVehicle(v);
    setClientId(v.clientId);
    setBrand(v.brand);
    setModel(v.model);
    setYear(v.year);
    setPlate(v.plate);
    setColor(v.color || '');
    setFuel(v.fuel || 'Flex');
    setMileage(v.mileage || '');
    setError(null);
    setShowForm(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!clientId) {
      setError('Selecione o cliente proprietário do veículo.');
      return;
    }
    if (brand.trim().length < 2 || model.trim().length < 1) {
      setError('Informe a marca e o modelo do veículo.');
      return;
    }
    if (!isValidVehicleYear(year)) {
      setError('Informe um ano válido de 4 dígitos.');
      return;
    }
    if (!isValidPlate(plate)) {
      setError('Informe uma placa válida no padrão brasileiro ou Mercosul (ex.: ABC1D23).');
      return;
    }

    try {
      repository.upsertVehicle({
        id: editingVehicle?.id,
        clientId,
        brand: brand.trim(),
        model: model.trim(),
        year: year.trim(),
        plate: formatPlate(plate),
        color: color.trim() || undefined,
        fuel: fuel.trim() || undefined,
        mileage: mileage.trim() || undefined,
      });
      setShowForm(false);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar veículo.');
    }
  };

  const getClientName = (id: string) =>
    state.clients.find((c) => c.id === id)?.name || 'Cliente não encontrado';

  const filteredVehicles = state.vehicles.filter((v) => {
    if (clientFilter !== 'all' && v.clientId !== clientFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      v.brand.toLowerCase().includes(q) ||
      v.model.toLowerCase().includes(q) ||
      v.plate.toLowerCase().includes(q) ||
      getClientName(v.clientId).toLowerCase().includes(q)
    );
  });

  const selectedVehicle = state.vehicles.find((v) => v.id === historyVehicleId);
  const vehicleOrders = state.workOrders.filter(
    (w) => w.vehicleId === historyVehicleId
  );
  const vehicleQuotes = state.quotes.filter((q) => q.vehicleId === historyVehicleId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
            Gestão de Veículos
          </h2>
          <p className="text-sm text-[#A9B2BD] mt-1">
            Múltiplos veículos por cliente com placa, ano e histórico técnico.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          disabled={state.clients.length === 0}
          className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] disabled:opacity-50 text-[#0A0C0F] text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar veículo</span>
        </button>
      </div>

      {state.clients.length === 0 && (
        <div className="p-4 rounded-lg bg-[#171B20] border border-[#343B43] text-xs text-[#C5CBD3]">
          Cadastre ao menos um cliente no módulo <strong>Clientes</strong> antes de
          vincular um veículo.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-[#DC2626]/15 border border-[#DC2626]/50 text-sm text-[#FCA5A5] flex items-center gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filtros */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7 relative">
          <Search className="w-4 h-4 text-[#9BA3AE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por placa, marca, modelo ou cliente..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg bg-[#171B20] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
          />
        </div>
        <div className="sm:col-span-5">
          <select
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            aria-label="Filtrar por cliente"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#171B20] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
          >
            <option value="all">Todos os clientes</option>
            {state.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="p-5 sm:p-6 rounded-xl bg-[#171B20] border border-[#FF6B24]/60 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#343B43] pb-3">
            <h3 className="text-base font-bold text-[#F5F6F7]">
              {editingVehicle ? 'Editar veículo' : 'Cadastrar veículo'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-[#0A0C0F] flex items-center justify-center text-[#9BA3AE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Cliente proprietário *
              </label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              >
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.whatsapp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Marca *
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Ex.: Honda"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Modelo *
              </label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Ex.: Civic EX"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Ano *
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={year}
                onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="2021"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums focus:outline-none focus:border-[#FF6B24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Placa *
              </label>
              <input
                type="text"
                maxLength={7}
                value={plate}
                onChange={(e) => setPlate(formatPlate(e.target.value))}
                placeholder="ABC1D23"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm font-mono uppercase text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Cor (opcional)
              </label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="Prata"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                Quilometragem atual
              </label>
              <input
                type="text"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                placeholder="45.000 km"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums focus:outline-none focus:border-[#FF6B24]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#D5DBE3] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-sm font-bold cursor-pointer"
            >
              Salvar veículo
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`${
            selectedVehicle ? 'lg:col-span-7' : 'lg:col-span-12'
          } rounded-xl bg-[#171B20] border border-[#343B43] overflow-hidden`}
        >
          {filteredVehicles.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#9BA3AE]">
              Nenhum veículo cadastrado para este filtro.
            </div>
          ) : (
            <div className="divide-y divide-[#343B43]/70">
              {filteredVehicles.map((v) => {
                const isSelected = historyVehicleId === v.id;
                return (
                  <div
                    key={v.id}
                    className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isSelected ? 'bg-[#0A0C0F]/80' : 'hover:bg-[#0A0C0F]/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Car className="w-4 h-4 text-[#FF6B24] shrink-0" />
                        <h3 className="text-sm sm:text-base font-bold text-[#F5F6F7]">
                          {v.brand} {v.model} ({v.year})
                        </h3>
                        <span className="font-mono text-xs text-[#FF6B24] font-semibold">
                          {v.plate}
                        </span>
                      </div>
                      <p className="text-xs text-[#B4BCC6]">
                        Proprietário: {getClientName(v.clientId)}
                        {v.mileage ? ` · ${v.mileage}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setHistoryVehicleId(isSelected ? null : v.id)
                        }
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-medium text-[#D5DBE3] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5 text-[#FF6B24]" />
                        <span>Histórico de serviços</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditForm(v)}
                        aria-label={`Editar veículo ${v.plate}`}
                        className="min-h-[38px] min-w-[38px] rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] flex items-center justify-center text-[#D5DBE3] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {selectedVehicle && (
          <div className="lg:col-span-5 p-5 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4">
            <div className="flex items-start justify-between border-b border-[#343B43] pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#FF6B24]">
                  Histórico do veículo
                </p>
                <h3 className="text-base font-bold text-[#F5F6F7] mt-0.5">
                  {selectedVehicle.brand} {selectedVehicle.model} ·{' '}
                  <span className="font-mono">{selectedVehicle.plate}</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHistoryVehicleId(null)}
                className="min-h-[34px] min-w-[34px] rounded-lg hover:bg-[#0A0C0F] flex items-center justify-center text-[#9BA3AE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9BA3AE] uppercase tracking-[0.05em]">
                Ordens de Serviço ({vehicleOrders.length})
              </p>
              {vehicleOrders.length === 0 ? (
                <p className="text-xs text-[#9BA3AE]">
                  Nenhuma ordem de serviço registrada para este veículo.
                </p>
              ) : (
                vehicleOrders.map((wo) => (
                  <div
                    key={wo.id}
                    className="p-3 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs space-y-1"
                  >
                    <div className="flex justify-between">
                      <span className="font-mono text-[#D5DBE3]">{wo.orderNumber}</span>
                      <span className="text-[#4ADE80] font-semibold">{wo.stage}</span>
                    </div>
                    <p className="text-[#C5CBD3]">{wo.summary}</p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9BA3AE] uppercase tracking-[0.05em]">
                Orçamentos ({vehicleQuotes.length})
              </p>
              {vehicleQuotes.length === 0 ? (
                <p className="text-xs text-[#9BA3AE]">Nenhum orçamento para este veículo.</p>
              ) : (
                vehicleQuotes.map((q) => (
                  <div
                    key={q.id}
                    className="p-3 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs flex justify-between items-center"
                  >
                    <div>
                      <span className="font-mono text-[#D5DBE3] block">{q.code}</span>
                      <span className="text-[#9BA3AE]">{q.status}</span>
                    </div>
                    <span className="font-mono font-bold text-[#F5F6F7] tabular-nums">
                      {formatCurrencyBRL(q.totalAmount)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
