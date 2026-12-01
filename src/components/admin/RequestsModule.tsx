import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Mail,
  MessageSquare,
  X,
} from 'lucide-react';
import { repository } from '../../services/repository';
import { formatDateTimeBR } from '../../services/validation';
import type {
  DemoDatabaseState,
  QuoteRequest,
  QuoteRequestStatus,
} from '../../types/domain';

interface RequestsModuleProps {
  state: DemoDatabaseState;
  onRefresh: () => void;
  onConvertRequestToQuote: (params: {
    clientId: string;
    vehicleId: string;
    requestId: string;
    initialServiceDescription: string;
  }) => void;
}

const REQUEST_STATUSES: QuoteRequestStatus[] = [
  'Nova',
  'Em análise',
  'Convertida em orçamento',
  'Arquivada',
];

export function RequestsModule({
  state,
  onRefresh,
  onConvertRequestToQuote,
}: RequestsModuleProps) {
  const [tab, setTab] = useState<'quotes' | 'contacts'>('quotes');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);

  const handleStatusChange = (id: string, status: QuoteRequestStatus) => {
    repository.updateQuoteRequestStatus(id, status);
    onRefresh();
  };

  const handleConvert = (req: QuoteRequest) => {
    // Procura cliente existente pelo WhatsApp ou cria um novo
    const normalizedReqPhone = req.whatsapp.replace(/\D/g, '');
    let client = state.clients.find(
      (c) => c.whatsapp.replace(/\D/g, '') === normalizedReqPhone
    );

    if (!client) {
      client = repository.upsertClient({
        name: req.clientName,
        whatsapp: req.whatsapp,
        notes: `Criado a partir da solicitação ${req.protocol}.`,
        lgpdConsent: req.lgpdConsent,
      });
    }

    // Procura veículo compatível ou cria um novo provisório para o cliente
    let vehicle = state.vehicles.find(
      (v) =>
        v.clientId === client.id &&
        v.brand.toLowerCase() === req.vehicleBrand.toLowerCase() &&
        v.model.toLowerCase() === req.vehicleModel.toLowerCase()
    );

    if (!vehicle) {
      vehicle = repository.upsertVehicle({
        clientId: client.id,
        brand: req.vehicleBrand,
        model: req.vehicleModel,
        year: req.vehicleYear,
        plate: 'PEND000',
        mileage: req.mileage ? `${req.mileage} km` : undefined,
      });
    }

    onRefresh();
    onConvertRequestToQuote({
      clientId: client.id,
      vehicleId: vehicle.id,
      requestId: req.id,
      initialServiceDescription: `${req.desiredService} — ${req.problemDescription.slice(
        0,
        80
      )}`,
    });
  };

  const filteredRequests = state.quoteRequests.filter((r) =>
    statusFilter === 'all' ? true : r.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
            Solicitações recebidas
          </h2>
          <p className="text-sm text-[#A9B2BD] mt-1">
            Pedidos de orçamento enviados pelo formulário público e mensagens de contato.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-[#171B20] border border-[#343B43] self-start">
          <button
            type="button"
            onClick={() => setTab('quotes')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'quotes'
                ? 'bg-[#FF6B24] text-[#0A0C0F]'
                : 'text-[#C5CBD3] hover:text-[#F5F6F7]'
            }`}
          >
            Orçamentos ({state.quoteRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('contacts')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'contacts'
                ? 'bg-[#FF6B24] text-[#0A0C0F]'
                : 'text-[#C5CBD3] hover:text-[#F5F6F7]'
            }`}
          >
            Contatos ({state.contactMessages.length})
          </button>
        </div>
      </div>

      {tab === 'quotes' ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {['all', ...REQUEST_STATUSES].map((st) => (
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
                {st === 'all' ? 'Todas' : st}
              </button>
            ))}
          </div>

          {filteredRequests.length === 0 ? (
            <div className="p-10 rounded-xl bg-[#171B20] border border-[#343B43] text-center text-sm text-[#9BA3AE]">
              Nenhuma solicitação de orçamento neste filtro.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((req) => (
                <article
                  key={req.id}
                  className="p-5 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#343B43]/70 pb-3">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#9BA3AE] tabular-nums">
                        <span>{req.protocol}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDateTimeBR(req.createdAt)}</span>
                        {req.isDemoExample && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#FF6B24]">Exemplo Demo</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#F5F6F7]">
                        {req.clientName} ·{' '}
                        <span className="font-mono text-sm font-normal text-[#D5DBE3] tabular-nums">
                          {req.whatsapp}
                        </span>
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={req.status}
                        onChange={(e) =>
                          handleStatusChange(
                            req.id,
                            e.target.value as QuoteRequestStatus
                          )
                        }
                        aria-label={`Status da solicitação ${req.protocol}`}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-xs font-semibold text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
                      >
                        {REQUEST_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-xs text-[#9BA3AE] block">Veículo</span>
                      <span className="font-semibold text-[#F5F6F7]">
                        {req.vehicleBrand} {req.vehicleModel} ({req.vehicleYear})
                      </span>
                      {req.mileage && (
                        <span className="block text-xs text-[#A9B2BD] tabular-nums">
                          {req.mileage} km
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-xs text-[#9BA3AE] block">
                        Serviço desejado
                      </span>
                      <span className="font-semibold text-[#FF6B24]">
                        {req.desiredService}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs text-[#9BA3AE] block">
                        Consentimento LGPD
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#4ADE80]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Registrado em {formatDateTimeBR(req.lgpdConsentAt)}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#0A0C0F] border border-[#343B43]/70 text-sm text-[#D5DBE3]">
                    {req.problemDescription}
                  </div>

                  {req.photos.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-[#9BA3AE]">
                        Fotografias anexadas ({req.photos.length})
                      </span>
                      <div className="flex flex-wrap gap-2.5">
                        {req.photos.map((photo) => (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => setPreviewPhotoUrl(photo.dataUrl)}
                            className="relative w-20 h-20 rounded-lg overflow-hidden border border-[#343B43] hover:border-[#FF6B24] cursor-pointer group"
                          >
                            <img
                              src={photo.dataUrl}
                              alt={photo.name}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <Eye className="w-4 h-4 text-white" />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => handleConvert(req)}
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Abrir orçamento a partir desta solicitação</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          {state.contactMessages.length === 0 ? (
            <div className="p-10 rounded-xl bg-[#171B20] border border-[#343B43] text-center text-sm text-[#9BA3AE]">
              Nenhuma mensagem de contato registrada.
            </div>
          ) : (
            state.contactMessages.map((msg) => (
              <div
                key={msg.id}
                className="p-5 rounded-xl bg-[#171B20] border border-[#343B43] space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#FF6B24]" />
                    <h3 className="text-base font-bold text-[#F5F6F7]">{msg.subject}</h3>
                  </div>
                  <span className="text-xs font-mono text-[#9BA3AE] tabular-nums">
                    {formatDateTimeBR(msg.createdAt)} · {msg.status}
                  </span>
                </div>
                <p className="text-xs text-[#B4BCC6]">
                  De: <strong className="text-[#F5F6F7]">{msg.name}</strong> · Contato:{' '}
                  {msg.contactInfo}
                </p>
                <p className="p-3.5 rounded-lg bg-[#0A0C0F] border border-[#343B43]/70 text-sm text-[#D5DBE3]">
                  {msg.message}
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      repository.markContactMessageStatus(
                        msg.id,
                        msg.status === 'Nova' ? 'Respondida' : 'Nova'
                      );
                      onRefresh();
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-xs font-medium text-[#D5DBE3] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#FF6B24]" />
                    <span>
                      {msg.status === 'Nova'
                        ? 'Marcar como respondida'
                        : 'Reabrir como nova'}
                    </span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {previewPhotoUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setPreviewPhotoUrl(null)}
        >
          <div className="relative max-w-3xl max-h-[85vh]">
            <button
              type="button"
              onClick={() => setPreviewPhotoUrl(null)}
              className="absolute -top-10 right-0 text-white hover:text-[#FF6B24] inline-flex items-center gap-1 text-sm cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Fechar</span>
            </button>
            <img
              src={previewPhotoUrl}
              alt="Fotografia anexada pelo cliente"
              className="max-h-[80vh] w-auto rounded-lg border border-[#343B43]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
