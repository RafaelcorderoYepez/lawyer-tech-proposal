import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SurveyHeader, headerButtonClass } from "@/components/survey-kit";
import { useEffect, useState } from "react";
import { Scale, LogOut, Users, Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConsultantGate, signOutConsultant } from "@/lib/consultant-auth";
import { fmtDate, loadLeads, type Lead, type LeadStatus } from "@/lib/legaltech";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Panel Consultor — Diagnósticos LegalTech" },
      { name: "description", content: "Revisión de diagnósticos LegalTech recibidos desde estudios de abogados en Chile." },
      { property: "og:title", content: "Panel Consultor — Diagnósticos LegalTech" },
      { property: "og:description", content: "Gestione leads, cotizaciones en UF y propuestas para bufetes chilenos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPanel,
});

export const STATUS_STYLES: Record<LeadStatus, string> = {
  nuevo: "bg-primary/15 text-primary hover:bg-primary/15",
  revisado: "bg-accent text-accent-foreground hover:bg-accent",
  enviado: "bg-success/15 text-success hover:bg-success/15",
};

const STATUS_LABEL: Record<LeadStatus, string> = { nuevo: "Nuevo", revisado: "Revisado", enviado: "Enviado" };

function AdminPanel() {
  const navigate = useNavigate();
  return (
    <ConsultantGate onExit={() => navigate({ to: "/" })}>
      <AdminPanelContent />
    </ConsultantGate>
  );
}

function AdminPanelContent() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setLeads(loadLeads());
  }, []);

  const total = leads.length;
  const nuevos = leads.filter((l) => l.status === "nuevo").length;
  const enviados = leads.filter((l) => l.status === "enviado").length;

  return (
    <div className="min-h-screen bg-muted/50">
      <SurveyHeader
        icon={<Scale className="size-5" />}
        title="Panel Consultor"
        subtitle="Revisión de Diagnósticos LegalTech"
        right={
          <Button variant="outline" size="sm" className={headerButtonClass} onClick={() => { void signOutConsultant(); navigate({ to: "/" }); }}>
            <LogOut className="size-4" /> Salir
          </Button>
        }
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Kpi icon={<Users className="h-4 w-4" />} label="Total de leads" value={total} />
          <Kpi icon={<Sparkles className="h-4 w-4" />} label="Nuevos" value={nuevos} />
          <Kpi icon={<Send className="h-4 w-4" />} label="Propuestas enviadas" value={enviados} />
        </div>

        <div className="rounded-xl border border-border bg-card shadow-sm">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">Diagnósticos recibidos</h2>
            <p className="text-xs text-muted-foreground">Estudios que completaron el formulario de diagnóstico.</p>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Firma / Estudio</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="hidden sm:table-cell">Fecha</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                      Aún no hay diagnósticos recibidos.
                    </TableCell>
                  </TableRow>
                )}
                {leads.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-medium text-foreground">{l.firm.estudio || "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{l.contact.nombre}</TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{l.contact.email}</TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">{fmtDate(l.createdAt)}</TableCell>
                    <TableCell>
                      <Badge className={STATUS_STYLES[l.status]}>{STATUS_LABEL[l.status]}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link to="/admin/$leadId" params={{ leadId: l.id }}>
                          Revisar
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </div>
  );
}

function Kpi({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </div>
      <p className="mt-2 text-3xl font-semibold text-foreground">{value}</p>
    </div>
  );
}
