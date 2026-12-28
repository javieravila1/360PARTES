import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Layers, ShieldCheck, X } from 'lucide-react';
import { SEO_SOLUTIONS, SEO_SOLUTIONS_BY_SLUG, type SeoSolutionSpec } from './seoSolutionsData';
import { RollingPillButton } from './PaymarkPrimitives';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function SeoSolutionPage({ slug }: { slug: string }) {
  const spec: SeoSolutionSpec = SEO_SOLUTIONS_BY_SLUG[slug] || SEO_SOLUTIONS[0];
  const related = SEO_SOLUTIONS.filter((s) => s.slug !== spec.slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.title = spec.metaTitle;
    upsertMeta('name', 'description', spec.metaDescription);
    upsertMeta('name', 'keywords', spec.keywords);
    upsertMeta('property', 'og:title', spec.metaTitle);
    upsertMeta('property', 'og:description', spec.metaDescription);
    upsertMeta('property', 'og:url', `https://360partes.cloud${spec.path}`);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `https://360partes.cloud${spec.path}`);
  }, [spec]);

  return (
    <div
      data-landing-root="true"
      className="font-landing min-h-screen bg-[#080B12] text-white antialiased selection:bg-[#2563EB]/35"
    >
      {/* Header limpio */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#080B12]/90 backdrop-blur-xl">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-10 h-[68px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo.png" alt="360PARTES" className="w-8 h-8 object-contain" />
            <span className="text-[18px] font-medium tracking-[-0.02em] text-white">
              360<span className="text-[#60A5FA]">PARTES</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[13.5px] text-white/75">
            <Link to="/" className="hover:text-white transition inline-flex items-center gap-1.5">
              <ArrowLeft size={14} /> Inicio
            </Link>
            {related.slice(0, 2).map((item) => (
              <Link key={item.slug} to={item.path} className="hover:text-white transition truncate max-w-[200px]">
                {item.badge.split('·')[0].trim()}
              </Link>
            ))}
            <Link to="/#planes" className="hover:text-white transition">
              Planes
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center px-3.5 h-[40px] rounded-full text-[13.5px] text-white/80 hover:text-white hover:bg-white/[0.06] transition"
            >
              Iniciar sesión
            </Link>
            <RollingPillButton to="/registro" label="Crear cuenta" className="!h-[40px] !px-5 !text-[13.5px]" />
          </div>
        </div>
      </header>

      <main className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-20">
        {/* Hero SEO */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#121D34] border border-blue-400/25 text-[11.5px] font-mono uppercase tracking-[0.14em] text-[#93C5FD]">
              <Layers size={12} /> {spec.badge}
            </span>
            <h1 className="text-[34px] sm:text-[44px] lg:text-[48px] font-medium tracking-[-0.025em] leading-[1.08] text-white">
              {spec.h1}
            </h1>
            <p className="text-[16px] sm:text-[17.5px] text-[#9BA5B8] leading-[1.6]">{spec.lead}</p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <RollingPillButton to="/registro" label={spec.ctaLabel} size="lg" />
              <Link
                to="/#demo"
                className="inline-flex items-center gap-2 px-5 h-[52px] rounded-full bg-white/[0.05] hover:bg-white/[0.10] border border-white/[0.12] text-[14.5px] font-medium text-white transition"
              >
                Ver demo en vivo <ArrowRight size={15} />
              </Link>
            </div>

            <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[#9BA5B8]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> Desde $120.000 COP / mes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> Hasta 3 sedes y 20 usuarios incluidos
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[24px] bg-[#0E1420] border border-white/[0.09] p-3 shadow-[0_32px_90px_-22px_rgba(0,0,0,0.9)]">
              <div className="aspect-[16/10] rounded-[16px] overflow-hidden bg-[#071121] border border-blue-400/20">
                <img
                  src={spec.heroImage}
                  alt={spec.heroImageAlt}
                  className="w-full h-full object-cover object-left-top"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Capacidades clave */}
        <section>
          <div className="max-w-[680px] mb-10">
            <span className="text-[11.5px] font-mono uppercase tracking-[0.16em] text-[#60A5FA]">
              Arquitectura lista para producción
            </span>
            <h2 className="mt-2 text-[28px] sm:text-[36px] font-medium tracking-[-0.02em] text-white">
              Todo lo que necesitas sin parches ni hojas de cálculo
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {spec.highlights.map((h) => (
              <article
                key={h.title}
                className="rounded-2xl bg-[#0D1320] border border-white/[0.08] p-6 space-y-2.5"
              >
                <h3 className="text-[18px] font-medium text-white">{h.title}</h3>
                <p className="text-[14.5px] text-[#9BA5B8] leading-[1.6]">{h.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Tabla comparativa SEO */}
        <section>
          <div className="max-w-[680px] mb-8">
            <span className="text-[11.5px] font-mono uppercase tracking-[0.16em] text-[#60A5FA]">
              Comparativa directa
            </span>
            <h2 className="mt-2 text-[28px] sm:text-[34px] font-medium tracking-[-0.02em] text-white">
              360PARTES frente a softwares ERP tradicionales
            </h2>
          </div>
          <div className="rounded-2xl bg-[#0D1320] border border-white/[0.08] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[12px] font-mono uppercase tracking-wider text-[#9BA5B8]">
                    <th className="py-4 px-5">Capacidad</th>
                    <th className="py-4 px-5 text-[#60A5FA]">360PARTES Cloud ERP</th>
                    <th className="py-4 px-5">Software tradicional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-[14px]">
                  {spec.comparisonRows.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-4 px-5 font-medium text-white">{row.feature}</td>
                      <td className="py-4 px-5 text-emerald-300">
                        <span className="inline-flex items-start gap-2">
                          <Check size={16} className="shrink-0 mt-0.5 text-emerald-400" />
                          <span>{row.us}</span>
                        </span>
                      </td>
                      <td className="py-4 px-5 text-[#8E9BB0]">
                        <span className="inline-flex items-start gap-2">
                          <X size={15} className="shrink-0 mt-0.5 text-rose-400/70" />
                          <span>{row.legacy}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Casos de uso + FAQs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-medium text-white">Ideal para tu operación</h2>
            <ul className="space-y-3 text-[14.5px] text-[#C8D0DF]">
              {spec.useCases.map((u) => (
                <li key={u} className="flex items-start gap-2.5">
                  <ShieldCheck size={17} className="text-[#60A5FA] shrink-0 mt-0.5" />
                  <span>{u}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-medium text-white">Preguntas frecuentes</h2>
            <div className="space-y-3">
              {spec.faqs.map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-[#0D1320] border border-white/[0.08] p-5 space-y-2"
                >
                  <h3 className="text-[16px] font-medium text-white">{faq.q}</h3>
                  <p className="text-[14px] text-[#9BA5B8] leading-[1.6]">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enlaces internos entre soluciones (clave para autoridad SEO interna) */}
        <section className="pt-10 border-t border-white/[0.08]">
          <h2 className="text-[20px] font-medium text-white mb-5">Otras soluciones de 360PARTES</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={item.path}
                className="group rounded-2xl bg-[#0D1320] border border-white/[0.08] hover:border-blue-400/40 p-5 transition flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#60A5FA]">
                    {item.badge}
                  </div>
                  <div className="mt-1.5 text-[15.5px] font-medium text-white group-hover:text-[#93C5FD] transition">
                    {item.h1}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[13px] text-[#60A5FA]">
                  Explorar solución <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
