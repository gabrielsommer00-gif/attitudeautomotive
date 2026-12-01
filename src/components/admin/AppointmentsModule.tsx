import { useState } from 'react';
import { Calendar, CheckCircle2, Clock, Info, RefreshCw } from 'lucide-react';
import { repository } from '../../services/repository';
import { formatDateBR, formatDateTimeBR } from '../../services/validation';
import type {
  AppointmentRequest,
  AppointmentStatus,
  DemoDatabaseState,
} from '../../types/domain';

interface AppointmentsModuleProps {
  state: DemoDatabaseState;
  onRefresh: () => void;
}

const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'Solicitação recebida',
  'Aguardando confirmação',
  'Confirmado',
  'Reagendamento necessário',
];

export function AppointmentsModule({
  state,
  onRefresh,
}: AppointmentsModuleProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] =
    useState<AppointmentStatus>('Aguardando confirmação');
  const [draftConfirmedTime, setDraftConfirmedTime] = useState('');
  const [draftNotes, setDraftNotes] = useState('');

  const startEdit = (apt: AppointmentRequest) => {
    setEditingId(apt.id);
    setDraftStatus(apt.status);
    setDraftConfirmedTime(apt.confirmedDateTime || '');
    setDraftNotes(apt.internalNotes || '');
  };

  const handleSave = (id: string) => {
    repository.updateAppointment(id, {
      status: draftStatus,
      confirmedDateTime: draftConfirmedTime.trim() || undefined,
      internalNotes: draftNotes.trim() || undefined,
    });
    setEditingId(null);
    onRefresh();
  };

  const filtered = state.appointments.filter((a) =>
    statusFilter === 'all' ? true : a.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
          Gestão de Agendamentos
        </h2>
        <p className="text-sm text-[#A9B2BD] mt-1">
          Triagem e confirmação manual de solicitações conforme disponibilidade real da
          oficina.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[#171B20] border border-[#343B43] flex items-start gap-2.5 text-xs text-[#C5CBD3]">
        <Info className="w-4 h-4 text-[#FF6B24] shrink-0 mt-0.5" />
        <span>
          Regra operacional: nenhuma solicitação pública é confirmada automaticamente.
          A equipe deve confirmar o horário após checagem interna.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {['all', ...APPOINTMENT_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              statusFilter === st
                ? 'bg-[#FF6B24]/15 border-[#FF6B24] text-[#FF6B24]'
                : 'bg-[#171B20] border-[#343B43] text-[#C5CBD3] hover:border-[#9BA3AE]'
            }`}
          >
            {st === 'all' ? 'Todos' : st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#171B20] border border-[#343B43] text-center text-sm text-[#9BA3AE]">
          Nenhum agendamento encontrado neste filtro.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((apt) => {
            const isEditing = editingId === apt.id;
            return (
              <article
                key={apt.id}
                className="p-5 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#9BA3AE] tabular-nums">
                      <span>{apt.protocol}</span>
                      <span aria-hidden="true">·</span>
                      <span>Criado em {formatDateTimeBR(apt.createdAt)}</span>
                      {apt.isDemoExample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#FF6B24]">Exemplo Demo</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#F5F6F7] mt-1">
                      {apt.clientName} ·{' '}
                      <span className="font-mono text-sm font-normal text-[#D5DBE3]">
                        {apt.phone}
                      </span>
                    </h3>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF6B24]">
                    {apt.status === 'Confirmado' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
                    ) : apt.status === 'Reagendamento necessário' ? (
                      <RefreshCw className="w-4 h-4 text-[#FF6B24]" />
                    ) : apt.status === 'Aguardando confirmação' ? (
                      <Clock className="w-4 h-4 text-[#FBBF24]" />
                    ) : (
                      <Calendar className="w-4 h-4 text-[#93C5FD]" />
                    )}
                    <span
                      className={
                        apt.status === 'Confirmado'
                          ? 'text-[#4ADE80]'
                          : apt.status === 'Aguardando confirmação'
                          ? 'text-[#FBBF24]'
                          : apt.status === 'Solicitação recebida'
                          ? 'text-[#93C5FD]'
                          : 'text-[#FF6B24]'
                      }
                    >
                      {apt.status}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-[#9BA3AE] block">Veículo</span>
                    <span className="text-[#F5F6F7] font-medium">
                      {apt.vehicleSummary}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#9BA3AE] block">Serviço</span>
                    <span className="text-[#F5F6F7] font-medium">{apt.service}</span>
                  </div>
                  <div>
                    <span className="text-xs text-[#9BA3AE] block">
                      Preferência solicitada
                    </span>
                    <span className="text-[#F5F6F7] font-medium tabular-nums">
                      {formatDateBR(apt.desiredDate)} · {apt.desiredPeriod}
                    </span>
                  </div>
                </div>

                {apt.confirmedDateTime && (
                  <p className="text-xs text-[#4ADE80]">
                    Horário confirmado pela equipe: {apt.confirmedDateTime}
                  </p>
                )}

                {apt.notes && (
                  <p className="text-xs text-[#B4BCC6]">
                    Observação do cliente: {apt.notes}
                  </p>
                )}

                {isEditing ? (
                  <div className="p-4 rounded-lg bg-[#0A0C0F] border border-[#343B43] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#D5DBE3] mb-1">
                          Status do agendamento
                        </label>
                        <select
                          value={draftStatus}
                          onChange={(e) =>
                            setDraftStatus(e.target.value as AppointmentStatus)
                          }
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#171B20] border border-[#343B43] text-sm text-[#F5F6F7]"
                        >
                          {APPOINTMENT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#D5DBE3] mb-1">
                          Data e horário confirmado (manual)
                        </label>
                        <input
                          type="text"
                          value={draftConfirmedTime}
                          onChange={(e) => setDraftConfirmedTime(e.target.value)}
                          placeholder="Ex.: 04/12/2026 às 09:00"
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#171B20] border border-[#343B43] text-sm text-[#F5F6F7]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#D5DBE3] mb-1">
                        Nota interna da equipe
                      </label>
                      <input
                        type="text"
                        value={draftNotes}
                        onChange={(e) => setDraftNotes(e.target.value)}
                        placeholder="Registro interno ou instrução de reagendamento"
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#171B20] border border-[#343B43] text-sm text-[#F5F6F7]"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#171B20] border border-[#343B43] text-xs text-[#C5CBD3] cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSave(apt.id)}
                        className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#FF6B24] text-[#0A0C0F] text-xs font-bold cursor-pointer"
                      >
                        Salvar atualização
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => startEdit(apt)}
                      className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-semibold text-[#F5F6F7] cursor-pointer"
                    >
                      Gerenciar confirmação
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
