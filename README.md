# Consultoria a Abogados

Crea una aplicación web moderna en React, Tailwind CSS y Shadcn UI para un "Generador de Diagnóstico, PRD y Propuesta Comercial en PDF" enfocado en ESTUDIOS JURÍDICOS Y ABOGADOS EN CHILE.

La interfaz debe incluir:

1. HEADER: Título "Generador de Propuestas Web & Automatización para Estudios Jurídicos (Chile)" con un badge de "Cumplimiento Ley 21.719 / 19.799".

2. PANEL DE CONFIGURACIÓN (FORMULARIO DINÁMICO):

   - Datos del Cliente: Nombre del Estudio, Socio Principal, Email, RUT/Teléfono, Cantidad de Abogados/Asociados.

   - Selección de Áreas de Práctica (Costo 0 UF en cotización, pero cambia dinámicamente el diagnóstico):

     [ ] Derecho Laboral

     [ ] Derecho Penal / Delitos Económicos (Ley 20.393)

     [ ] Derecho Civil y Familia

     [ ] Corporativo, M&A y Pactos de Accionistas

     [ ] Tributario (SII / TTA)

     [ ] Inmobiliario, Urbanístico y CBR

     [ ] Administrativo / Licitaciones

     [ ] Compliance & Protección de Datos (Ley 21.719)

   - TOGGLE / FLAG 1: "Sitio Web Base & Cumplimiento Normativo (25 UF)" (Activado por defecto).

   - TOGGLE / FLAG 2: "Módulo de Automatización Operativa e IA Legal" (Opcional).

3. SECCIÓN DINÁMICA SEGÚN FLAGS:

   - Si FLAG 1 está activo, mostrar checklist del Sitio Web Base:

     * 5 Páginas Core (Inicio, Socios, Áreas, Casos/Blog, Contacto).

     * Integraciones nativas: Google Maps, WhatsApp Business, Widget Accesibilidad WCAG 2.1 AA.

     * Módulo de Cumplimiento Básico: Banner y Privacidad Ley 21.719 (Protección Datos) y Ley 19.628.

   - Si FLAG 2 está activo, desplegar checkboxes de Add-ons Operacionales & IA:

     [ ] Alertador y Sincronizador PJUD / Oficina Judicial Virtual (+12 UF)

     [ ] Ensamblado Automático de Contratos y Escritos Tipo (+10 UF)

     [ ] Integración Firma Electrónica Avanzada FEA/FES (Ley 19.799) (+8 UF)

     [ ] Portal Privado de Clientes / Seguimiento de Causas (+15 UF)

     [ ] OCR Clasificador de Escrituras y Sentencias con IA (+18 UF)

     [ ] Chatbot Pre-calificador RAG de 1.ª Atención Legal 24/7 (+14 UF)

     [ ] PII Guardrails & Anonymizer para datos sensibles (+10 UF)

4. PANEL DE VISTA PREVIA Y CALCULADORA EN VIVO:

   - Muestra el Total en UF (y conversión estimada a CLP) actualizado en tiempo real.

   - Pestañas para previsualizar: "1. Resumen Ejecutivo", "2. Diagnóstico Operativo", "3. PRD Técnico", "4. Presupuesto & Roadmap".

Usa un diseño elegante, profesional y corporativo (tonos azul marino, gris pizarra y acentos dorado/bronce suaves), ideal para el sector legal chileno.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://lawyer-tech-proposal.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/45a06b5e-a4d3-48fb-98b0-fbce01ec061c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
