import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Info,
  RefreshCw,
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '../../services/catalog';
import { repository } from '../../services/repository';
import {
  formatBrazilPhone,
  formatDateBR,
  isValidBrazilPhone,
} from '../../services/validation';
import type {
  AppointmentPeriod,
  AppointmentRequest,
  AppointmentStatus,
} from '../../types/domain';

interface AppointmentSectionProps {
  onAppointmentCreated?: () => void;
}

const EXAMPLE_STATUS_SHOWCASE: Array<{
  protocol: string;
  vehicle: string;
  service: string;
  period: string;
  status: AppointmentStatus;
  note: string;
}> = [
  {
    protocol: 'EX-01',
    vehicle: 'Veículo Exemplo A (Sedan)',
    service: 'Revisão automotiva',
    period: 'Manhã',
    status: 'Solicitação recebida',
    note: 'Pedido registrado; aguardando triagem inicial da equipe.',
  },
  {
    protocol: 'EX-02',
    vehicle: 'Veículo Exemplo B (SUV)',
    service: 'Troca de óleo e filtros',
    period: 'Tarde',
    status: 'Aguardando confirmação',
    note: 'Equipe verificando disponibilidade de box e elevador.',
  },
  {
    protocol: 'EX-03',
    vehicle: 'Veículo Exemplo C (Hatch)',
    service: 'Diagnóstico automotivo',
    period: 'Manhã · 09:00',
    status: 'Confirmado',
    note: 'Horário validado manualmente pela oficina.',
  },
  {
    protocol: 'EX-04',
    vehicle: 'Veículo Exemplo D (Utilitário)',
    service: 'Freios',
    period: 'A combinar',
    status: 'Reagendamento necessário',
    note: 'Janela solicitada indisponível; equipe propõe novo horário.',
  },
];

function StatusBadgeText({ status }: { status: AppointmentStatus }) {
  switch (status) {
    case 'Confirmado':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4ADE80]">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
    case 'Aguardando confirmação':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FBBF24]">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
    case 'Reagendamento necessário':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF6B24]">
          <RefreshCw className="w-3.5 h-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93C5FD]">
          <CalendarClock className="w-3.5 h-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
  }
}

export function AppointmentSection({ onAppointmentCreated }: AppointmentSectionProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleSummary, setVehicleSummary] = useState('');
  const [service, setService] = useState(SERVICE_CATEGORIES[0].name);
  const [desiredDate, setDesiredDate] = useState('');
  const [desiredPeriod, setDesiredPeriod] = useState<AppointmentPeriod>('Manhã');
  const [notes, setNotes] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sessionAppointments, setSessionAppointments] = useState<AppointmentRequest[]>([]);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (clientName.trim().length < 3) {
      nextErrors.clientName = 'Informe seu nome completo.';
    }
    if (!isValidBrazilPhone(phone)) {
      nextErrors.phone = 'Informe um telefone/WhatsApp válido com DDD.';
    }
    if (vehicleSummary.trim().length < 3) {
      nextErrors.vehicleSummary = 'Informe marca, modelo e ano aproximado do veículo.';
    }
    if (!desiredDate) {
      nextErrors.desiredDate = 'Escolha a data desejada.';
    } else if (desiredDate < todayIso) {
      nextErrors.desiredDate = 'Escolha uma data a partir de hoje.';
    }
    if (!lgpdConsent) {
      nextErrors.lgpdConsent =
        'Confirme o consentimento para registro demonstrativo da solicitação.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    try {
      const created = repository.submitAppointmentRequest({
        clientName,
        phone,
        vehicleSummary,
        service,
        desiredDate,
        desiredPeriod,
        notes,
        lgpdConsent,
      });

      setSessionAppointments((prev) => [created, ...prev]);
      setClientName('');
      setPhone('');
      setVehicleSummary('');
      setDesiredDate('');
      setDesiredPeriod('Manhã');
      setNotes('');
      setLgpdConsent(false);
      setErrors({});
      onAppointmentCreated?.();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Não foi possível registrar a solicitação.'
      );
    }
  };

  return (
    <section
      id="agendamento"
      className="py-16 sm:py-24 bg-[#0A0C0F] border-b border-[#343B43]/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#FF6B24] mb-2">
            Agendamento de atendimento
          </p>
          <h2
            className="font-display-condensed text-3xl sm:text-4xl font-bold text-[#F5F6F7] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Solicite uma data e acompanhe a confirmação
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#B4BCC6] leading-relaxed">
            Envie sua preferência de dia e período. O sistema registra o pedido sem
            confirmar automaticamente horários que ainda não foram liberados pela
            oficina.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Formulário */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 p-5 sm:p-8 rounded-xl bg-[#171B20] border border-[#343B43] space-y-5"
          >
            <div className="p-3.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] flex items-start gap-2.5 text-xs text-[#C5CBD3]">
              <Info className="w-4 h-4 text-[#FF6B24] shrink-0 mt-0.5" />
              <span>
                Nenhuma solicitação é confirmada automaticamente. A equipe analisa a
                disponibilidade operacional antes de alterar o status para{' '}
                <strong className="text-[#F5F6F7]">Confirmado</strong>.
              </span>
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-[#DC2626]/15 border border-[#DC2626]/50 text-sm text-[#FCA5A5] flex items-center gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="apt-name"
                  className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                >
                  Nome *
                </label>
                <input
                  id="apt-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                />
                {errors.clientName && (
                  <p className="mt-1 text-xs text-[#FCA5A5]">{errors.clientName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="apt-phone"
                  className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                >
                  Telefone / WhatsApp *
                </label>
                <input
                  id="apt-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatBrazilPhone(e.target.value))}
                  placeholder="(11) 99999-9999"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] tabular-nums focus:outline-none focus:border-[#FF6B24]"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#FCA5A5]">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="apt-vehicle"
                  className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                >
                  Veículo *
                </label>
                <input
                  id="apt-vehicle"
                  type="text"
                  value={vehicleSummary}
                  onChange={(e) => setVehicleSummary(e.target.value)}
                  placeholder="Ex.: Hyundai HB20 2020"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                />
                {errors.vehicleSummary && (
                  <p className="mt-1 text-xs text-[#FCA5A5]">{errors.vehicleSummary}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="apt-service"
                  className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                >
                  Serviço *
                </label>
                <select
                  id="apt-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
                >
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                  <option value="Avaliação geral">Avaliação geral</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="apt-date"
                  className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                >
                  Data desejada *
                </label>
                <input
                  id="apt-date"
                  type="date"
                  min={todayIso}
                  value={desiredDate}
                  onChange={(e) => setDesiredDate(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] tabular-nums focus:outline-none focus:border-[#FF6B24]"
                />
                {errors.desiredDate && (
                  <p className="mt-1 text-xs text-[#FCA5A5]">{errors.desiredDate}</p>
                )}
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#D5DBE3] mb-1.5">
                  Período desejado *
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Manhã', 'Tarde', 'A combinar'] as AppointmentPeriod[]).map(
                    (period) => (
                      <button
                        key={period}
                        type="button"
                        onClick={() => setDesiredPeriod(period)}
                        className={`min-h-[44px] px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          desiredPeriod === period
                            ? 'bg-[#FF6B24] text-[#0A0C0F] border-[#FF6B24]'
                            : 'bg-[#0A0C0F] text-[#C5CBD3] border-[#343B43] hover:border-[#9BA3AE]'
                        }`}
                      >
                        {period}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="apt-notes"
                className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
              >
                Observações (opcional)
              </label>
              <textarea
                id="apt-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Alguma restrição de horário ou detalhe importante?"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
              />
            </div>

            <div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lgpdConsent}
                  onChange={(e) => setLgpdConsent(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#FF6B24] rounded cursor-pointer shrink-0"
                />
                <span className="text-xs text-[#B4BCC6] leading-relaxed">
                  Autorizo o registro demonstrativo desta solicitação de agendamento
                  (armazenada localmente neste navegador).
                </span>
              </label>
              {errors.lgpdConsent && (
                <p className="mt-1 text-xs text-[#FCA5A5]">{errors.lgpdConsent}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] px-6 py-3 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-sm font-bold tracking-[0.04em] uppercase transition-colors cursor-pointer"
            >
              Solicitar agendamento
            </button>
          </form>

          {/* Painel de status (somente solicitações desta sessão + exemplos ilustrativos) */}
          <div className="lg:col-span-5 space-y-5">
            {sessionAppointments.length > 0 && (
              <div className="p-5 rounded-xl bg-[#171B20] border border-[#FF6B24]/50 space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#FF6B24]">
                    Sua solicitação nesta sessão (Demo Local)
                  </p>
                  <p className="text-xs text-[#A9B2BD] mt-1">
                    Salva apenas no seu navegador para demonstração; ainda não
                    transmitida à oficina.
                  </p>
                </div>

                <div className="space-y-3">
                  {sessionAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="p-3.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-[#9BA3AE] tabular-nums">
                          {apt.protocol}
                        </span>
                        <StatusBadgeText status={apt.status} />
                      </div>
                      <p className="text-sm font-semibold text-[#F5F6F7]">
                        {apt.vehicleSummary}
                      </p>
                      <p className="text-xs text-[#B4BCC6]">
                        {apt.service} · {formatDateBR(apt.desiredDate)} ·{' '}
                        {apt.desiredPeriod}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-5 sm:p-6 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#9BA3AE]">
                  Exemplos demonstrativos de status
                </p>
                <p className="text-xs text-[#A9B2BD] mt-1 leading-relaxed">
                  Registros fictícios apenas para ilustrar os quatro estados de
                  acompanhamento disponíveis na plataforma.
                </p>
              </div>

              <div className="divide-y divide-[#343B43]/60">
                {EXAMPLE_STATUS_SHOWCASE.map((ex) => (
                  <div key={ex.protocol} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-mono text-[#9BA3AE] tabular-nums">
                        {ex.protocol} · Exemplo
                      </span>
                      <StatusBadgeText status={ex.status} />
                    </div>
                    <p className="text-sm font-semibold text-[#F5F6F7]">
                      {ex.vehicle} · <span className="font-normal text-[#B4BCC6]">{ex.service}</span>
                    </p>
                    <p className="text-xs text-[#9BA3AE]">{ex.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
