import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Scale, ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AREAS,
  BOTTLENECKS,
  FEATURES,
  PALETAS,
  PUBLICOS,
  TONOS,
  upsertLead,
  type Lead,
} from "@/lib/legaltech";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Diagnóstico LegalTech Gratuito | Estudios de Abogados en Chile" },
      {
        name: "description",
        content:
          "Formulario de diagnóstico de modernización legal para estudios de abogados en Chile: presencia digital, áreas de práctica, automatización PJUD y portal de clientes.",
      },
      { property: "og:title", content: "Diagnóstico LegalTech Gratuito | Estudios de Abogados en Chile" },
      {
        property: "og:description",
        content: "Consultoría tecnológica para bufetes chilenos: diagnóstico gratuito en 6 pasos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiagnosticoPage,
});

const STEPS = [
  "Contacto",
  "Firma / Estudio",
  "Presencia Digital",
  "Áreas de Práctica",
  "Cuellos de Botella",
  "Features Deseadas",
];

const emptyLead = (): Omit<Lead, "id" | "createdAt" | "status"> => ({
  contact: { nombre: "", email: "", telefono: "" },
  firm: { estudio: "", razonSocial: "", direccion: "", telefono: "", horario: "", publicos: [] },
  digital: { dominio: "", correo: "", tono: TONOS[1], paleta: PALETAS[0] },
  areas: [],
  bottlenecks: [],
  features: [],
  notes: { pago: "50% pie a la firma, 50% contra entrega.", internas: "" },
});

function DiagnosticoPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(emptyLead());
  const [done, setDone] = useState(false);

  const progress = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const canContinue = () => {
    if (step === 0) return data.contact.nombre.trim() && /\S+@\S+\.\S+/.test(data.contact.email);
    if (step === 1) return data.firm.estudio.trim().length > 1;
    return true;
  };

  const submit = () => {
    const lead: Lead = {
      ...data,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "nuevo",
    };
    upsertLead(lead);
    setDone(true);
    toast.success("Diagnóstico enviado", { description: "Un consultor revisará su caso en las próximas 48 horas." });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0047AB] text-white">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight text-slate-900 sm:text-base">
                Consultoría Tecnológica
              </h1>
              <p className="text-xs text-slate-500">Para Estudios de Abogados en Chile</p>
            </div>
          </div>
          <Link
            to="/admin"
            className="hidden text-xs font-medium text-[#0284C7] hover:underline sm:inline"
          >
            Panel Consultor
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {done ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h2 className="mt-4 text-xl font-semibold text-slate-900">Diagnóstico recibido</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Gracias, {data.contact.nombre}. Prepararemos el diagnóstico de modernización legal de{" "}
              {data.firm.estudio || "su estudio"} y le enviaremos la propuesta a {data.contact.email}.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setData(emptyLead());
                  setStep(0);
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
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
                <span>
                  Paso {step + 1} de {STEPS.length} — {STEPS[step]}
                </span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">
                {step === 0 && "Diagnóstico Gratuito de Modernización Legal"}
                {step === 1 && "Datos de la firma o estudio"}
                {step === 2 && "Presencia digital y branding"}
                {step === 3 && "Áreas de práctica"}
                {step === 4 && "Cuellos de botella operativos"}
                {step === 5 && "Herramientas deseadas"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {step === 0 && "Comencemos con los datos del socio o abogado responsable."}
                {step === 1 && "Información institucional del bufete."}
                {step === 2 && "Cómo se ve hoy su estudio en internet."}
                {step === 3 && "Seleccione todas las especialidades que ejerce el estudio."}
                {step === 4 && "Marque las ineficiencias que hoy consumen horas facturables."}
                {step === 5 && "Módulos que le gustaría incorporar."}
              </p>

              <div className="mt-6 space-y-5">
                {step === 0 && (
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

                {step === 1 && (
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
                        onToggle={(v) => setData({ ...data, firm: { ...data.firm, publicos: toggle(data.firm.publicos, v) } })}
                      />
                    </Field>
                  </div>
                )}

                {step === 2 && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Dominio del sitio web actual">
                      <Input
                        value={data.digital.dominio}
                        onChange={(e) => setData({ ...data, digital: { ...data.digital, dominio: e.target.value } })}
                        placeholder="www.estudio.cl"
                      />
                    </Field>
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

                {step === 3 && (
                  <OptionGrid options={AREAS} selected={data.areas} onToggle={(v) => setData({ ...data, areas: toggle(data.areas, v) })} />
                )}
                {step === 4 && (
                  <OptionGrid
                    options={BOTTLENECKS}
                    selected={data.bottlenecks}
                    onToggle={(v) => setData({ ...data, bottlenecks: toggle(data.bottlenecks, v) })}
                  />
                )}
                {step === 5 && (
                  <OptionGrid
                    options={FEATURES}
                    selected={data.features}
                    onToggle={(v) => setData({ ...data, features: toggle(data.features, v) })}
                  />
                )}
              </div>

              <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-200 pt-5">
                <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
                  <ArrowLeft className="mr-1 h-4 w-4" /> Atrás
                </Button>
                {step < STEPS.length - 1 ? (
                  <Button
                    className="bg-[#0047AB] hover:bg-[#003a8c]"
                    onClick={() => setStep((s) => s + 1)}
                    disabled={!canContinue()}
                  >
                    Continuar <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                ) : (
                  <Button className="bg-[#0047AB] hover:bg-[#003a8c]" onClick={submit}>
                    Enviar diagnóstico
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-10 sm:px-6">
        <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
          <p>Sus datos se procesan bajo Ley 19.628. No compartimos información con terceros.</p>
        </div>
      </footer>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="text-xs font-medium text-slate-700">{label}</Label>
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
              active ? "border-[#0284C7] bg-sky-50 text-slate-900" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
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
