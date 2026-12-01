import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  FileWarning,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '../../services/catalog';
import { repository } from '../../services/repository';
import {
  OFFICIAL_WHATSAPP_NUMBER,
  buildQuoteWhatsAppMessage,
  buildWhatsAppLink,
  formatBrazilPhone,
  isValidBrazilPhone,
  isValidVehicleYear,
  openWhatsAppUrl,
} from '../../services/validation';
import type {
  CompanySettings,
  UploadedPhotoAttachment,
} from '../../types/domain';

interface QuoteRequestSectionProps {
  preselectedService: string;
  settings: CompanySettings;
  onRequestCreated?: () => void;
}

const MAX_PHOTOS = 4;
const MAX_FILE_SIZE_BYTES = 1.5 * 1024 * 1024; // 1.5 MB per file in local demo

export function QuoteRequestSection({
  preselectedService,
  settings,
  onRequestCreated,
}: QuoteRequestSectionProps) {
  const [clientName, setClientName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [vehicleBrand, setVehicleBrand] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('');
  const [mileage, setMileage] = useState('');
  const [desiredService, setDesiredService] = useState(
    preselectedService || SERVICE_CATEGORIES[0].name
  );
  const [problemDescription, setProblemDescription] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [photos, setPhotos] = useState<UploadedPhotoAttachment[]>([]);
  const [lgpdConsent, setLgpdConsent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setDesiredService(preselectedService);
    }
  }, [preselectedService]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setSubmitError(null);
    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setSubmitError(`Você pode anexar no máximo ${MAX_PHOTOS} fotografias.`);
      return;
    }

    const accepted: UploadedPhotoAttachment[] = [];
    for (const file of files.slice(0, remainingSlots)) {
      if (!file.type.startsWith('image/')) {
        setSubmitError('Apenas arquivos de imagem (JPG, PNG, WebP) são permitidos.');
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setSubmitError(
          `A imagem "${file.name}" excede o limite de 1,5 MB para demonstração.`
        );
        continue;
      }

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Falha ao ler imagem.'));
        reader.readAsDataURL(file);
      });

      accepted.push({
        id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type,
        dataUrl,
      });
    }

    if (accepted.length > 0) {
      setPhotos((prev) => [...prev, ...accepted]);
    }
  };

  const removePhoto = (photoId: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (clientName.trim().length < 3) {
      nextErrors.clientName = 'Informe seu nome completo.';
    }
    if (!isValidBrazilPhone(whatsapp)) {
      nextErrors.whatsapp = 'Informe um WhatsApp válido com DDD.';
    }
    if (vehicleBrand.trim().length < 2) {
      nextErrors.vehicleBrand = 'Informe a marca do veículo.';
    }
    if (vehicleModel.trim().length < 1) {
      nextErrors.vehicleModel = 'Informe o modelo do veículo.';
    }
    if (!isValidVehicleYear(vehicleYear)) {
      nextErrors.vehicleYear = 'Informe um ano válido (4 dígitos).';
    }
    if (!desiredService.trim()) {
      nextErrors.desiredService = 'Selecione o serviço desejado.';
    }
    if (problemDescription.trim().length < 10) {
      nextErrors.problemDescription =
        'Descreva brevemente o sintoma ou necessidade (mínimo 10 caracteres).';
    }
    if (!lgpdConsent) {
      nextErrors.lgpdConsent =
        'Confirme o consentimento para registro demonstrativo dos dados.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    try {
      const additionalParts: string[] = [];
      if (additionalNotes.trim()) {
        additionalParts.push(additionalNotes.trim());
      }
      if (mileage.trim()) {
        additionalParts.push(`Quilometragem: ${mileage.trim()}`);
      }
      if (photos.length > 0) {
        additionalParts.push(
          `${photos.length} foto(s) anexada(s) no formulário (enviarei no WhatsApp se necessário)`
        );
      }

      const message = buildQuoteWhatsAppMessage({
        clientName,
        phone: whatsapp,
        vehicleBrand,
        vehicleModel,
        vehicleYear,
        desiredService,
        problemDescription,
        additionalInfo:
          additionalParts.join(' · ') || 'Nenhuma observação adicional.',
      });

      const waUrl =
        buildWhatsAppLink(
          settings.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER,
          message
        ) || `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}`;

      openWhatsAppUrl(waUrl);

      const fullProblemNotes = additionalNotes.trim()
        ? `${problemDescription.trim()}\n\nObservações: ${additionalNotes.trim()}`
        : problemDescription;

      repository.submitQuoteRequest({
        clientName,
        whatsapp,
        vehicleBrand,
        vehicleModel,
        vehicleYear,
        mileage,
        desiredService,
        problemDescription: fullProblemNotes,
        photos,
        lgpdConsent,
      });

      setLastWhatsappUrl(waUrl);
      setClientName('');
      setWhatsapp('');
      setVehicleBrand('');
      setVehicleModel('');
      setVehicleYear('');
      setMileage('');
      setProblemDescription('');
      setAdditionalNotes('');
      setPhotos([]);
      setLgpdConsent(false);
      setErrors({});
      onRequestCreated?.();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Erro ao abrir solicitação no WhatsApp.'
      );
    }
  };

  return (
    <section
      id="orcamento"
      className="py-16 sm:py-24 bg-[#11151A] border-b border-[#343B43]/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Coluna informativa */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#FF6B24] mb-2">
                Orçamento preliminar
              </p>
              <h2
                className="font-display-condensed text-3xl sm:text-4xl font-bold text-[#F5F6F7] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Solicite seu orçamento com clareza
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#B4BCC6] leading-relaxed">
                Descreva o veículo, o sintoma observado e anexe fotografias se
                necessário. Nossa estrutura foi pensada para registrar todos os detalhes
                antes do atendimento presencial.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#171B20] border border-[#343B43] space-y-3 text-sm text-[#C5CBD3]">
              <div className="flex items-start gap-2.5">
                <FileWarning className="w-4 h-4 text-[#FF6B24] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#F5F6F7]">
                    Modo demonstrativo (persistência local)
                  </p>
                  <p className="mt-1 text-xs text-[#A9B2BD] leading-relaxed">
                    Nesta versão demonstrativa, os dados preenchidos são armazenados
                    apenas localmente no navegador para teste do fluxo e consulta no
                    painel administrativo — nenhuma informação é transmitida
                    automaticamente à oficina nesta etapa.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm text-[#B4BCC6]">
              <p className="font-semibold text-[#F5F6F7]">Como funciona na prática:</p>
              <ol className="space-y-2.5 text-sm">
                <li className="flex gap-3">
                  <span className="font-mono text-[#FF6B24] tabular-nums">01.</span>
                  <span>Você informa os dados do carro e o que percebeu no uso diário.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-[#FF6B24] tabular-nums">02.</span>
                  <span>
                    A equipe analisa a solicitação e define a necessidade de avaliação
                    técnica presencial.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-[#FF6B24] tabular-nums">03.</span>
                  <span>
                    Qualquer serviço ou peça só avança após apresentação clara e sua
                    aprovação.
                  </span>
                </li>
              </ol>
            </div>
          </div>

          {/* Coluna do formulário */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-5 sm:p-8 rounded-xl bg-[#171B20] border border-[#343B43] space-y-5"
            >
              {lastWhatsappUrl && (
                <div
                  role="status"
                  className="p-4 rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/40 text-xs sm:text-sm text-[#BBF7D0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
                    <span>
                      Conversa no WhatsApp aberta com os dados preenchidos. Confira a
                      mensagem e toque em <strong>ENVIAR</strong>.
                    </span>
                  </div>
                  <a
                    href={lastWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#4ADE80] underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    Abrir WhatsApp novamente
                  </a>
                </div>
              )}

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
                      htmlFor="quote-name"
                      className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                    >
                      Nome do cliente *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Seu nome completo"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                    />
                    {errors.clientName && (
                      <p className="mt-1 text-xs text-[#FCA5A5]">{errors.clientName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-whatsapp"
                      className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                    >
                      WhatsApp *
                    </label>
                    <input
                      id="quote-whatsapp"
                      type="tel"
                      inputMode="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(formatBrazilPhone(e.target.value))}
                      placeholder="(11) 99999-9999"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] tabular-nums focus:outline-none focus:border-[#FF6B24]"
                    />
                    {errors.whatsapp && (
                      <p className="mt-1 text-xs text-[#FCA5A5]">{errors.whatsapp}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="quote-brand"
                      className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                    >
                      Marca do veículo *
                    </label>
                    <input
                      id="quote-brand"
                      type="text"
                      value={vehicleBrand}
                      onChange={(e) => setVehicleBrand(e.target.value)}
                      placeholder="Ex.: Volkswagen"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                    />
                    {errors.vehicleBrand && (
                      <p className="mt-1 text-xs text-[#FCA5A5]">{errors.vehicleBrand}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-model"
                      className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                    >
                      Modelo *
                    </label>
                    <input
                      id="quote-model"
                      type="text"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      placeholder="Ex.: T-Cross"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                    />
                    {errors.vehicleModel && (
                      <p className="mt-1 text-xs text-[#FCA5A5]">{errors.vehicleModel}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-year"
                      className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                    >
                      Ano *
                    </label>
                    <input
                      id="quote-year"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={vehicleYear}
                      onChange={(e) =>
                        setVehicleYear(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      placeholder="Ex.: 2021"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] tabular-nums focus:outline-none focus:border-[#FF6B24]"
                    />
                    {errors.vehicleYear && (
                      <p className="mt-1 text-xs text-[#FCA5A5]">{errors.vehicleYear}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-mileage"
                      className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                    >
                      Quilometragem (opcional)
                    </label>
                    <input
                      id="quote-mileage"
                      type="text"
                      value={mileage}
                      onChange={(e) => setMileage(e.target.value)}
                      placeholder="Ex.: 54.000 km"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] tabular-nums focus:outline-none focus:border-[#FF6B24]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quote-service"
                      className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                    >
                      Serviço desejado *
                    </label>
                    <select
                      id="quote-service"
                      value={desiredService}
                      onChange={(e) => setDesiredService(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] focus:outline-none focus:border-[#FF6B24]"
                    >
                      {SERVICE_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                      <option value="Outro serviço / Avaliação geral">
                        Outro serviço / Avaliação geral
                      </option>
                    </select>
                    {errors.desiredService && (
                      <p className="mt-1 text-xs text-[#FCA5A5]">
                        {errors.desiredService}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-description"
                    className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                  >
                    Descrição detalhada do tratamento ou serviço desejado *
                  </label>
                  <textarea
                    id="quote-description"
                    rows={4}
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    placeholder="Especifique detalhadamente o que deseja para o veículo, sintomas observados, ruídos, avisos no painel ou revisão..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                  />
                  {errors.problemDescription && (
                    <p className="mt-1 text-xs text-[#FCA5A5]">
                      {errors.problemDescription}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="quote-additional-notes"
                    className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                  >
                    Observações adicionais (opcional)
                  </label>
                  <textarea
                    id="quote-additional-notes"
                    rows={2}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="Preferência de horário para retorno, detalhes complementares ou informações extras..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                  />
                </div>

                {/* Upload de fotografias */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[#D5DBE3]">
                      Anexar fotografias (opcional · até {MAX_PHOTOS} imagens)
                    </span>
                    <span className="text-xs text-[#9BA3AE] tabular-nums">
                      {photos.length}/{MAX_PHOTOS}
                    </span>
                  </div>

                  <label
                    htmlFor="quote-photos"
                    className="min-h-[48px] px-4 py-3 rounded-lg border border-dashed border-[#343B43] hover:border-[#FF6B24] bg-[#0A0C0F]/70 flex items-center justify-center gap-2.5 text-sm text-[#C5CBD3] cursor-pointer transition-colors"
                  >
                    <Camera className="w-4 h-4 text-[#FF6B24]" />
                    <span>Selecionar fotos do veículo ou componente</span>
                    <input
                      id="quote-photos"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>

                  {photos.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="relative rounded-lg overflow-hidden border border-[#343B43] bg-[#0A0C0F] aspect-square"
                        >
                          <img
                            src={photo.dataUrl}
                            alt={photo.name}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(photo.id)}
                            aria-label={`Remover foto ${photo.name}`}
                            className="absolute top-1.5 right-1.5 min-h-[32px] min-w-[32px] rounded-md bg-[#0A0C0F]/85 text-[#F5F6F7] hover:text-[#FF6B24] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Consentimento LGPD */}
                <div className="pt-1">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lgpdConsent}
                      onChange={(e) => setLgpdConsent(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#FF6B24] rounded cursor-pointer shrink-0"
                    />
                    <span className="text-xs text-[#B4BCC6] leading-relaxed">
                      Concordo com o tratamento dos meus dados pessoais apenas para
                      registro demonstrativo desta solicitação de orçamento, conforme a
                      Política de Privacidade (LGPD).
                    </span>
                  </label>
                  {errors.lgpdConsent && (
                    <p className="mt-1 text-xs text-[#FCA5A5]">{errors.lgpdConsent}</p>
                  )}
                </div>

              <button
                type="submit"
                className="w-full min-h-[50px] px-6 py-3.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] active:scale-[0.99] text-[#0A0C0F] text-sm font-bold tracking-[0.04em] uppercase transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>ENVIAR SOLICITAÇÃO</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
