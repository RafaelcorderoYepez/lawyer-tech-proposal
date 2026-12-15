import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Scale, ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, Globe, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ADDONS,
  AREAS,
  BOTTLENECKS,
  PALETAS,
  PASARELAS,
  PUBLICOS,
  TONOS,
  upsertLead,
  type Lead,
} from "@/lib/legaltech";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Diagnóstico Gratuito de Modernización | Estudios de Abogados en Chile" },
      {
        name: "description",
        content:
          "Diagnóstico gratuito de modernización legal para estudios de abogados en Chile: sitio web corporativo, portal de clientes y automatización operativa (PJUD, SII, RPA).",
      },
      { property: "og:title", content: "Diagnóstico Gratuito de Modernización | Estudios de Abogados en Chile" },
      {
        property: "og:description",
        content: "Un consultor revisa sus respuestas y le envía una propuesta a medida en 48 horas hábiles.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiagnosticoPage,
});

type StepKey = "contacto" | "firma" | "branding" | "areas" | "features" | "automatizacion";

const STEP_LABELS: Record<StepKey, string> = {
  contacto: "Contacto",
  firma: "Firma / Estudio",
  branding: "Sitio Web & Branding",
  areas: "Áreas de Práctica",
  features: "Funcionalidades avanzadas",
  automatizacion: "Automatización",
};

type FormState = {
  contact: { nombre: string; email: string; telefono: string };
  firm: { estudio: string; razonSocial: string; direccion: string; telefono: string; horario: string; publicos: string[] };
  digital: { tieneDominio: boolean; dominio: string; correo: string; tono: string; paleta: string };
  scope: { website: boolean; automation: boolean };
  areas: string[];
  areaOtra: string;
  addons: string[];
  pasarela: string;
  bottlenecks: string[];
};

const emptyForm = (): FormState => ({
  contact: { nombre: "", email: "", telefono: "" },
  firm: { estudio: "", razonSocial: "", direccion: "", telefono: "", horario: "", publicos: [] },
  digital: { tieneDominio: true, dominio: "", correo: "", tono: TONOS[0], paleta: PALETAS[0] },
  scope: { website: true, automation: false },
  areas: [],
  areaOtra: "",
  addons: [],
  pasarela: "",
  bottlenecks: [],
});

function DiagnosticoPage() {
  const [index, setIndex] = useState(0);
  const [data, setData] = useState<FormState>(emptyForm());
  const [done, setDone] = useState(false);

  const steps: StepKey[] = useMemo(
    () =>
      data.scope.website
        ? ["contacto", "firma", "branding", "areas", "features", "automatizacion"]
        : ["contacto", "firma", "automatizacion"],
    [data.scope.website],
  );

  const current = steps[Math.min(index, steps.length - 1)];
  const stepNumber = Math.min(index, steps.length - 1) + 1;
  const progress = (stepNumber / steps.length) * 100;

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const canContinue = () => {
    if (current === "contacto") return !!data.contact.nombre.trim() && /\S+@\S+\.\S+/.test(data.contact.email);
    if (current === "firma") return data.firm.estudio.trim().length > 1;
    if (current === "branding") return !!data.digital.tono && (!data.digital.tieneDominio || !!data.digital.dominio.trim());
    return true;
  };

  const submit = () => {
    const features = [...data.addons];
    if (data.pasarela) features.push(`Pasarela de pagos ${data.pasarela}`);
    const lead: Lead = {
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "nuevo",
      contact: data.contact,
      firm: data.firm,
      digital: {
        dominio: data.scope.website && data.digital.tieneDominio ? data.digital.dominio : "",
        correo: data.digital.correo,
        tono: data.digital.tono,
        paleta: data.digital.paleta,
        tieneDominio: data.digital.tieneDominio,
      },
      scope: data.scope,
      areas: data.scope.website ? data.areas : [],
      areaOtra: data.areaOtra,
      addons: data.scope.website ? data.addons : [],
      pasarela: data.scope.website ? data.pasarela : "",
      bottlenecks: data.scope.automation ? data.bottlenecks : [],
      features: data.scope.website ? features : [],
      notes: { pago: "50% pie a la firma, 50% contra entrega.", internas: "" },
    };
    upsertLead(lead);
    setDone(true);
    toast.success("Diagnóstico enviado", { description: "Un consultor revisará su caso en 48 horas hábiles." });
  };

  return (
    <div className="min-h-screen bg-muted/50">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0047AB] text-white">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight text-foreground sm:text-base">
                Consultoría Tecnológica
              </h1>
              <p className="text-xs text-muted-foreground">Para Estudios de Abogados en Chile</p>
            </div>
          </div>
          <Link to="/admin" className="hidden text-xs font-medium text-[#0284C7] hover:underline sm:inline">
            Panel Consultor
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {done ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center shadow-sm">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h2 className="mt-4 text-xl font-semibold text-foreground">Diagnóstico recibido</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Gracias, {data.contact.nombre}. Prepararemos el diagnóstico de modernización de{" "}
              {data.firm.estudio || "su estudio"} y le enviaremos la propuesta a {data.contact.email} en 48 horas
              hábiles.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setData(emptyForm());
                  setIndex(0);
                  setDone(false);
                }}
              >
                Enviar otro diagnóstico
              </Button>
              <Button asChild className="bg-[#0047AB] hover:bg-[#003a8c]">
                <Link to="/admin">Ir al Panel Consultor</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Diagnóstico Gratuito de Modernización
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Un consultor revisará sus respuestas y le enviará una propuesta a medida en 48 horas hábiles.
              </p>
              <div className="mt-5 mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>
                  Paso {stepNumber} de {steps.length} — {STEP_LABELS[current]}
                </span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <div className="mt-6 border-t border-border" />
            </div>

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-foreground">
                {current === "contacto" && "Datos de contacto"}
                {current === "firma" && "Datos de la firma o estudio"}
                {current === "branding" && "Presencia digital y branding"}
                {current === "areas" && "Áreas de práctica"}
                {current === "features" && "Funcionalidades avanzadas, Pagos"}
                {current === "automatizacion" && "Automatización operativa"}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {current === "contacto" &&
                  "Comencemos con los datos del socio o abogado, estos datos serán usados para enviar la propuesta comercial"}
                {current === "firma" && "Información institucional del bufete y alcance que desea solicitar."}
                {current === "branding" && "Cómo se ve hoy su estudio en internet."}
                {current === "areas" && "Seleccione todas las especialidades que ejerce el estudio."}
                {current === "features" &&
                  "Formulario de contacto, WhatsApp, Google Maps y widget de accesibilidad ya vienen incluidos en el sitio base. Aquí marque add-ons avanzados y la pasarela de pagos principal."}
                {current === "automatizacion" &&
                  "Además del sitio, ¿quiere incluir un roadmap de automatización operativa (SII, conciliación bancaria, remuneraciones, RPA)?"}
              </p>

              <div className="mt-6 space-y-5">
                {current === "contacto" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nombre completo del socio / abogado" className="sm:col-span-2">
                      <Input
                        value={data.contact.nombre}
                        onChange={(e) => setData({ ...data, contact: { ...data.contact, nombre: e.target.value } })}
                        placeholder="Ej. María José Vergara"
                      />
                    </Field>
                    <Field label="Email corporativo">
                      <Input
                        type="email"
                        value={data.contact.email}
                        onChange={(e) => setData({ ...data, contact: { ...data.contact, email: e.target.value } })}
                        placeholder="socio@estudio.cl"
                      />
                    </Field>
                    <Field label="Teléfono de contacto">
                      <Input
                        value={data.contact.telefono}
                        onChange={(e) => setData({ ...data, contact: { ...data.contact, telefono: e.target.value } })}
                        placeholder="+56 9 1234 5678"
                      />
                    </Field>
                  </div>
                )}

                {current === "firma" && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Nombre del estudio / bufete">
                        <Input
                          value={data.firm.estudio}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, estudio: e.target.value } })}
                          placeholder="Estudio Vergara & Cía."
                        />
                      </Field>
                      <Field label="Razón social">
                        <Input
                          value={data.firm.razonSocial}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, razonSocial: e.target.value } })}
                          placeholder="Vergara y Compañía SpA"
                        />
                      </Field>
                      <Field label="Dirección" className="sm:col-span-2">
                        <Input
                          value={data.firm.direccion}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, direccion: e.target.value } })}
                          placeholder="Av. Apoquindo 3000, Las Condes"
                        />
                      </Field>
                      <Field label="Teléfono de la empresa">
                        <Input
                          value={data.firm.telefono}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, telefono: e.target.value } })}
                          placeholder="+56 2 2345 6789"
                        />
                      </Field>
                      <Field label="Horario de atención">
                        <Input
                          value={data.firm.horario}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, horario: e.target.value } })}
                          placeholder="Lun a Vie, 09:00 – 18:00"
                        />
                      </Field>
                      <Field label="Público objetivo" className="sm:col-span-2">
                        <OptionGrid
                          options={PUBLICOS}
                          selected={data.firm.publicos}
                          onToggle={(v) =>
                            setData({ ...data, firm: { ...data.firm, publicos: toggle(data.firm.publicos, v) } })
                          }
                        />
                      </Field>
                    </div>

                    <div className="border-t border-border pt-5">
                      <p className="text-sm font-medium text-foreground">¿Qué alcance quiere solicitar?</p>
                      <SwitchCard
                        icon={<Globe className="h-5 w-5" />}
                        title="Solicitar Sitio Web"
                        detail="Sitio corporativo completo con páginas core, Google Maps, WhatsApp, formulario, widget de accesibilidad WCAG 2.1 AA y add-ons opcionales."
                        checked={data.scope.website}
                        onChange={(v) => setData({ ...data, scope: { ...data.scope, website: v } })}
                      />
                    </div>
                  </>
                )}

                {current === "branding" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="¿Tiene dominio registrado?" className="sm:col-span-2">
                      <RadioGroup
                        value={data.digital.tieneDominio ? "si" : "no"}
                        onValueChange={(v) =>
                          setData({
                            ...data,
                            digital: { ...data.digital, tieneDominio: v === "si", dominio: v === "si" ? data.digital.dominio : "" },
                          })
                        }
                        className="flex gap-6"
                      >
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="si" id="dom-si" />
                          <Label htmlFor="dom-si" className="text-sm text-foreground/80">Sí</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="no" id="dom-no" />
                          <Label htmlFor="dom-no" className="text-sm text-foreground/80">No</Label>
                        </div>
                      </RadioGroup>
                    </Field>

                    {data.digital.tieneDominio && (
                      <Field label="Nombre del dominio">
                        <Input
                          type="url"
                          value={data.digital.dominio}
                          onChange={(e) => setData({ ...data, digital: { ...data.digital, dominio: e.target.value } })}
                          placeholder="www.estudio.cl"
                        />
                      </Field>
                    )}

                    <Field label="Correo corporativo">
                      <Input
                        value={data.digital.correo}
                        onChange={(e) => setData({ ...data, digital: { ...data.digital, correo: e.target.value } })}
                        placeholder="contacto@estudio.cl"
                      />
                    </Field>

                    <Field label="Tono de marca">
                      <Select
                        value={data.digital.tono}
                        onValueChange={(v) => setData({ ...data, digital: { ...data.digital, tono: v } })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione un tono" />
                        </SelectTrigger>
                        <SelectContent>
                          {TONOS.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Paleta de colores">
                      <Select
                        value={data.digital.paleta}
                        onValueChange={(v) => setData({ ...data, digital: { ...data.digital, paleta: v } })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione una paleta" />
                        </SelectTrigger>
                        <SelectContent>
                          {PALETAS.map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                )}

                {current === "areas" && (
                  <div className="space-y-4">
                    <OptionGrid
                      options={AREAS}
                      selected={data.areas}
                      onToggle={(v) => setData({ ...data, areas: toggle(data.areas, v) })}
                    />
                    {data.areas.includes("Otra") && (
                      <Field label="Indique su área de práctica">
                        <Input
                          value={data.areaOtra}
                          onChange={(e) => setData({ ...data, areaOtra: e.target.value })}
                          placeholder="Ej. Derecho Migratorio"
                        />
                      </Field>
                    )}
                  </div>
                )}

                {current === "features" && (
                  <div className="space-y-6">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Add-ons del sitio
                      </p>
                      <OptionGrid
                        options={ADDONS}
                        selected={data.addons}
                        onToggle={(v) => setData({ ...data, addons: toggle(data.addons, v) })}
                      />
                    </div>
                    <Field label="Pasarela de pagos principal">
                      <Select value={data.pasarela} onValueChange={(v) => setData({ ...data, pasarela: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione una pasarela" />
                        </SelectTrigger>
                        <SelectContent>
                          {PASARELAS.map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                )}

                {current === "automatizacion" && (
                  <div className="space-y-5">
                    <p className="text-sm font-medium text-foreground">¿Quiere solicitar Automatización Operativa?</p>
                    <SwitchCard
                      icon={<Bot className="h-5 w-5" />}
                      title="Solicitar Automatización Operativa"
                      detail="Diagnóstico de cuellos de botella y roadmap modular por fases"
                      checked={data.scope.automation}
                      onChange={(v) => setData({ ...data, scope: { ...data.scope, automation: v } })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Si lo deja desactivado, la propuesta se enfocará únicamente en el sitio web
                    </p>

                    {data.scope.automation && (
                      <div className="border-t border-border pt-5">
                        <p className="text-sm font-medium text-foreground">Cuellos de botella operativos</p>
                        <p className="mb-3 text-sm text-muted-foreground">
                          Marque las ineficiencias que hoy consumen horas facturables.
                        </p>
                        <OptionGrid
                          options={BOTTLENECKS}
                          selected={data.bottlenecks}
                          onToggle={(v) => setData({ ...data, bottlenecks: toggle(data.bottlenecks, v) })}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
                <Button variant="outline" onClick={() => setIndex((s) => Math.max(0, s - 1))} disabled={index === 0}>
                  <ArrowLeft className="mr-1 h-4 w-4" /> Atrás
                </Button>
                {stepNumber < steps.length ? (
                  <Button
                    className="bg-[#0047AB] hover:bg-[#003a8c]"
                    onClick={() => setIndex((s) => s + 1)}
                    disabled={!canContinue()}
                  >
                    Continuar <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                ) : (
                  <Button className="bg-[#0047AB] hover:bg-[#003a8c]" onClick={submit}>
                    Solicitar Diagnóstico y propuesta <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-10 sm:px-6">
        <div className="flex items-start gap-2 rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
          <p>Sus datos se procesan bajo Ley 19.628. No compartimos información con terceros.</p>
        </div>
      </footer>
    </div>
  );
}

function SwitchCard({
  icon,
  title,
  detail,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div
      className={`mt-3 flex items-start gap-4 rounded-xl border p-4 transition-colors ${
        checked ? "border-[#0284C7] bg-sky-50" : "border-border bg-card"
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          checked ? "bg-[#0047AB] text-white" : "bg-muted text-muted-foreground"
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} className="mt-1" />
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="text-xs font-medium text-foreground/80">{label}</Label>
      {children}
    </div>
  );
}

function OptionGrid({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onToggle(opt)}
            className={`flex items-start gap-3 rounded-xl border p-3 text-left text-sm transition-colors ${
              active
                ? "border-[#0284C7] bg-sky-50 text-foreground"
                : "border-border bg-card text-foreground/80 hover:border-primary/40"
            }`}
          >
            <Checkbox checked={active} className="mt-0.5 pointer-events-none" />
            <span>{opt}</span>
          </button>
        );
      })}
    </div>
  );
}
