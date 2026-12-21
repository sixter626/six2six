"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { BOTON_VERDE, CAMPO, ROTULO } from "@/components/app/estilos";
import { guardarFiscal } from "@/app/app/estado/acciones";

type Tarifa = {
  id: string;
  nombre: string;
  descripcion: string | null;
  base: number;
  precio: number;
  iva: string;
  conCoche: boolean;
  tarjeta: boolean;
  transferencia: boolean;
  aprobacion: boolean;
  estado: "disponible" | "proximamente" | "cerrada" | "agotado";
  abre: string | null;
};
type Coche = { id: string; marca: string; modelo: string; anio: number | null; principal: boolean; foto: string | null };
type Fiscal = { id: string; nombre: string; detalle: string };

const euros = (n: number) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);
const H2 = "m-0 text-[13px] font-semibold tracking-[0.16em] text-gris uppercase";
const opcion = (activo: boolean) =>
  `flex min-h-16 items-center gap-3.5 rounded-[5px] border-[1.5px] bg-superficie-oscura px-4 py-3 text-left ${activo ? "border-verde" : "border-white/[0.12]"}`;

function Punto({ activo }: { activo: boolean }) {
  return <span className={`h-5 w-5 shrink-0 rounded-full border-2 ${activo ? "border-verde bg-verde shadow-[inset_0_0_0_3px_#161719]" : "border-white/30"}`} />;
}

const ERRORES: Record<string, string> = {
  ya_inscrito: "Ya estás inscrito en este evento.",
  falta_coche: "Elige el coche con el que vienes.",
  falta_fiscal: "Elige a quién facturamos.",
  sin_permiso: "Tu Membership no está activa.",
  tarifa_no_valida: "Esa tarifa no está disponible.",
  evento_pasado: "Este evento ya ha pasado.",
  stripe: "El pago no está disponible ahora mismo. Inténtalo más tarde.",
  agotado: "Este ticket se ha agotado.",
  venta_no_abierta: "La venta de este ticket aún no ha empezado.",
  venta_cerrada: "La venta de este ticket ha terminado.",
  metodo_no_valido: "Esa forma de pago no está disponible para este ticket.",
};

const ESTADO_VENTA: Record<Tarifa["estado"], string> = { disponible: "", proximamente: "Próximamente", cerrada: "Venta cerrada", agotado: "Agotado" };
const fechaCorta = (s: string) => new Date(s).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function FormularioInscripcion(p: {
  evento: string;
  aprobada: string | null;
  tarifas: Tarifa[];
  acompanante: { nombre: string; precio: number; maximo: number } | null;
  coches: Coche[];
  copilotos: { id: string; nombre: string; detalle: string }[];
  fiscales: Fiscal[];
  saldo: number;
  completo: boolean;
  nombre: string;
}) {
  const router = useRouter();
  const [tarifa, setTarifa] = useState(p.tarifas.find((x) => x.estado === "disponible")?.id ?? "");
  const [metodoElegido, setMetodo] = useState<"tarjeta" | "transferencia">("tarjeta");
  const [copis, setCopis] = useState(0);
  const [copiloto, setCopiloto] = useState("");
  const [coche, setCoche] = useState(p.coches.find((c) => c.principal)?.id ?? p.coches[0]?.id ?? "");
  const [elegido, setFiscal] = useState(p.fiscales[0]?.id ?? "");
  const fiscal = elegido || p.fiscales[0]?.id || "";
  const [usarSaldo, setUsarSaldo] = useState(p.saldo > 0);
  const [nuevoFiscal, setNuevoFiscal] = useState(p.fiscales.length === 0);
  const [tipoFiscal, setTipoFiscal] = useState<"persona" | "empresa">("persona");
  const [error, setError] = useState("");
  const [pendiente, empezar] = useTransition();

  const t = p.tarifas.find((x) => x.id === tarifa);
  const metodo = t && !t.tarjeta ? "transferencia" : t && !t.transferencia ? "tarjeta" : metodoElegido;
  const total = (t?.precio ?? 0) + copis * (p.acompanante?.precio ?? 0);
  const sinCobro = p.completo || !!t?.aprobacion;
  const conSaldo = usarSaldo && !sinCobro ? Math.min(p.saldo, total) : 0;
  const aPagar = total - conSaldo;

  function inscribir() {
    setError("");
    if (t?.conCoche && !coche) return setError(ERRORES.falta_coche);
    if (!fiscal) return setError(ERRORES.falta_fiscal);
    empezar(async () => {
      const { data, error } = await crearClienteNavegador().functions.invoke("inscripcion-pago", {
        body: {
          origen: window.location.origin,
          evento: p.evento,
          tarifa,
          acompanantes: copis,
          coche: t?.conCoche ? coche : null,
          fiscal,
          usar_saldo: usarSaldo,
          metodo,
        },
      });
      if (error || !data?.url) {
        const codigo = (await error?.context?.json?.().catch(() => null))?.error ?? "";
        const clave = Object.keys(ERRORES).find((k) => codigo.includes(k));
        return setError(clave ? ERRORES[clave] : "No hemos podido completar la inscripción. Inténtalo de nuevo.");
      }
      // El copiloto elegido se guarda en la inscripción recién creada (función asignar_copiloto en Supabase).
      if (copiloto) {
        const supabase = crearClienteNavegador();
        const { data: ins } = await supabase.from("inscripciones").select("id").eq("evento_id", p.evento).maybeSingle();
        if (ins) await supabase.rpc("asignar_copiloto", { p_inscripcion: ins.id, p_copiloto: copiloto });
      }
      window.location.href = data.url;
    });
  }

  return (
    <div className="flex flex-col">
      <section className="flex flex-col gap-2.5 px-5 pt-7">
        <h2 className={H2}>Tarifa</h2>
        {p.aprobada && (
          <p className="m-0 rounded-[5px] border border-verde/50 bg-superficie-oscura p-3 text-[13px] text-[#B4B8BC]">
            El equipo ha aprobado tu solicitud. Completa el pago para confirmar tu plaza.
          </p>
        )}
        {p.tarifas.map((x) => {
          const libre = x.estado === "disponible";
          return (
            <button
              key={x.id}
              type="button"
              disabled={!libre}
              aria-pressed={tarifa === x.id}
              onClick={() => setTarifa(x.id)}
              className={`${opcion(tarifa === x.id)} disabled:opacity-50`}
            >
              <Punto activo={tarifa === x.id} />
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-semibold">{x.nombre}</span>
                {x.descripcion && <span className="text-xs text-gris">{x.descripcion}</span>}
                {!libre && (
                  <span className="text-xs font-semibold text-[#FF8A80]">
                    {ESTADO_VENTA[x.estado]}
                    {x.estado === "proximamente" && x.abre ? ` · a la venta el ${fechaCorta(x.abre)}` : ""}
                  </span>
                )}
                {libre && x.aprobacion && <span className="text-xs text-[#E8C46A]">Requiere aprobación del equipo</span>}
              </span>
              <span className="flex flex-col items-end">
                <span className="text-[15px] font-semibold whitespace-nowrap">{euros(x.precio)}</span>
                <span className="text-[11px] text-gris">
                  {x.iva === "mas_iva" ? `${euros(x.base)} + IVA` : x.iva === "exento" ? "Sin IVA" : "IVA incluido"}
                </span>
              </span>
            </button>
          );
        })}
      </section>

      {p.acompanante && (
        <section className="flex flex-col gap-2.5 px-5 pt-6">
          <h2 className={H2}>Acompañante</h2>
          <div className="flex min-h-[60px] items-center justify-between rounded-[5px] border border-white/[0.08] bg-superficie-oscura pr-2 pl-4">
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-semibold">{p.acompanante.nombre}</span>
              <span className="text-xs text-gris">+ {euros(p.acompanante.precio)} cada uno</span>
            </span>
            <span className="flex items-center">
              <button type="button" aria-label="Quitar acompañante" onClick={() => setCopis((n) => Math.max(0, n - 1))} className="h-11 w-11 text-[22px]">
                −
              </button>
              <span className="w-5 text-center font-semibold">{copis}</span>
              <button type="button" aria-label="Añadir acompañante" onClick={() => setCopis((n) => Math.min(p.acompanante!.maximo, n + 1))} className="h-11 w-11 text-[22px]">
                +
              </button>
            </span>
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2.5 px-5 pt-6">
        <div className="flex items-baseline justify-between">
          <h2 className={H2}>¿Quién va de copiloto?</h2>
          <Link href="/app/perfil/copilotos" className="text-[13px] font-semibold text-verde">
            + Nuevo copiloto
          </Link>
        </div>
        {[{ id: "", nombre: "Voy sin copiloto", detalle: "" }, ...p.copilotos].map((c) => (
          <button key={c.id || "nadie"} type="button" aria-pressed={copiloto === c.id} onClick={() => setCopiloto(c.id)} className={opcion(copiloto === c.id)}>
            <Punto activo={copiloto === c.id} />
            <span className="flex flex-1 flex-col gap-0.5">
              <span className="text-[15px] font-semibold">{c.nombre}</span>
              {c.detalle && <span className="text-xs text-gris">{c.detalle}</span>}
            </span>
          </button>
        ))}
        {copiloto && <span className="text-xs text-gris">Lo verá el equipo en tu inscripción.</span>}
      </section>

      {t?.conCoche && (
        <section className="flex flex-col gap-2.5 pt-6">
          <div className="flex items-baseline justify-between px-5">
            <h2 className={H2}>Tu coche</h2>
            <Link href="/app/garaje/nuevo" className="text-[13px] font-semibold text-verde">
              + Añadir
            </Link>
          </div>
          {p.coches.length ? (
            <div className="flex gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
              {p.coches.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={coche === c.id}
                  onClick={() => setCoche(c.id)}
                  className={`flex w-[150px] shrink-0 flex-col gap-2 rounded-[5px] border-[1.5px] bg-superficie-oscura p-2 text-left ${coche === c.id ? "border-verde" : "border-white/[0.12]"}`}
                >
                  <span className="aspect-[4/3] w-full overflow-hidden rounded-[3px] bg-[#2A2C2F]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {c.foto && <img src={c.foto} alt="" className="h-full w-full object-cover" />}
                  </span>
                  <span className="flex flex-col px-1 pb-1">
                    <span className="truncate text-sm font-semibold">{c.modelo}</span>
                    <span className="text-xs text-gris">
                      {c.marca}
                      {c.anio ? ` · ${c.anio}` : ""}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="mx-5 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-4 text-[13px] text-[#B4B8BC]">
              Añade tu coche al garaje para inscribirte.
            </p>
          )}
        </section>
      )}

      <section className="flex flex-col gap-2.5 px-5 pt-6">
        <h2 className={H2}>Facturar a</h2>
        {p.fiscales.map((f) => (
          <button key={f.id} type="button" aria-pressed={fiscal === f.id} onClick={() => setFiscal(f.id)} className={opcion(fiscal === f.id)}>
            <Punto activo={fiscal === f.id} />
            <span className="flex flex-1 flex-col gap-0.5">
              <span className="text-[15px] font-semibold">{f.nombre}</span>
              <span className="text-xs text-gris">{f.detalle}</span>
            </span>
          </button>
        ))}
        {nuevoFiscal ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const datos = new FormData(e.currentTarget);
              empezar(async () => {
                const r = await guardarFiscal(datos);
                if (r.error) return setError(r.error);
                setNuevoFiscal(false);
                router.refresh();
              });
            }}
            className="flex flex-col gap-3 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-4"
          >
            <div className="flex gap-1 rounded-full border border-white/[0.08] bg-negro p-1">
              {(["persona", "empresa"] as const).map((x) => (
                <button
                  key={x}
                  type="button"
                  aria-pressed={tipoFiscal === x}
                  onClick={() => setTipoFiscal(x)}
                  className={`h-10 flex-1 rounded-full text-sm font-semibold ${tipoFiscal === x ? "bg-blanco text-negro" : "text-[#B4B8BC]"}`}
                >
                  {x === "persona" ? "Persona" : "Empresa"}
                </button>
              ))}
            </div>
            <input type="hidden" name="tipo" value={tipoFiscal} />
            <label className={ROTULO}>
              {tipoFiscal === "empresa" ? "Razón social" : "Nombre completo"}
              <input name="nombre_fiscal" required key={tipoFiscal} defaultValue={tipoFiscal === "persona" ? p.nombre : ""} className={CAMPO} />
            </label>
            <label className={ROTULO}>
              {tipoFiscal === "empresa" ? "CIF" : "NIF"}
              <input name="nif" required className={CAMPO} />
            </label>
            <label className={ROTULO}>
              Dirección fiscal
              <input name="direccion" required className={CAMPO} />
            </label>
            <div className="grid grid-cols-[2fr_3fr] gap-3">
              <label className={ROTULO}>
                C. postal
                <input name="codigo_postal" required inputMode="numeric" className={CAMPO} />
              </label>
              <label className={ROTULO}>
                Ciudad
                <input name="ciudad" required className={CAMPO} />
              </label>
            </div>
            <button type="submit" disabled={pendiente} className="self-start text-sm font-semibold text-verde disabled:opacity-50">
              Guardar datos de facturación
            </button>
          </form>
        ) : (
          <button type="button" onClick={() => setNuevoFiscal(true)} className="self-start text-[13px] font-semibold text-verde">
            + Otros datos de facturación
          </button>
        )}
      </section>

      {t && t.tarjeta && t.transferencia && !sinCobro && (
        <section className="flex flex-col gap-2.5 px-5 pt-6">
          <h2 className={H2}>Forma de pago</h2>
          {(["tarjeta", "transferencia"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={metodo === m} onClick={() => setMetodo(m)} className={opcion(metodo === m)}>
              <Punto activo={metodo === m} />
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-semibold">{m === "tarjeta" ? "Tarjeta" : "Transferencia bancaria"}</span>
                <span className="text-xs text-gris">{m === "tarjeta" ? "Tarjeta, Apple Pay o Google Pay. Plaza confirmada al momento." : "Te damos los datos; la plaza se confirma al recibirla."}</span>
              </span>
            </button>
          ))}
        </section>
      )}

      <div className="mx-5 mt-7 flex flex-col gap-3.5 border-t border-white/10 pt-5">
        {p.saldo > 0 && !sinCobro && (
          <label className="flex items-center justify-between gap-3 text-[15px]">
            <span className="flex flex-col">
              <span className="font-semibold">Usar mi saldo</span>
              <span className="text-xs text-gris">Disponible: {euros(p.saldo)}</span>
            </span>
            <input type="checkbox" checked={usarSaldo} onChange={(e) => setUsarSaldo(e.target.checked)} className="h-5 w-5 accent-verde" />
          </label>
        )}
        <div className="flex items-baseline justify-between">
          <span className="text-[15px] text-[#B4B8BC]">Total</span>
          <span className="text-2xl font-extrabold">{euros(total)}</span>
        </div>
        {conSaldo > 0 && (
          <>
            <div className="-mt-2 flex justify-between text-[13px] text-[#B4B8BC]">
              <span>Con tu saldo</span>
              <span>− {euros(conSaldo)}</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-[15px] font-semibold">A pagar</span>
              <span className="text-xl font-extrabold">{euros(aPagar)}</span>
            </div>
          </>
        )}
        {error && (
          <p role="alert" className="m-0 text-[13px] text-[#FF8A80]">
            {error}
          </p>
        )}
        <button type="button" disabled={pendiente || !tarifa} onClick={inscribir} className={BOTON_VERDE}>
          {pendiente
            ? "Un momento…"
            : t?.aprobacion
              ? "Enviar solicitud"
              : p.completo
                ? "Apuntarme a la lista de espera"
                : aPagar <= 0
                  ? "Inscribirme"
                  : metodo === "transferencia"
                    ? `Inscribirme · pagar ${euros(aPagar)} por transferencia`
                    : `Pagar ${euros(aPagar)} e inscribirme`}
        </button>
        <span className="text-center text-xs leading-normal text-[#8A9096]">
          {t?.aprobacion
            ? "No se cobra nada ahora. El equipo revisará tu solicitud y te avisaremos para completar el pago."
            : p.completo
              ? "Está completo: entrarás en la lista de espera sin pagar nada. Si se libera una plaza, tendrás 48 h para confirmarla."
              : metodo === "transferencia"
                ? "Te enseñaremos los datos bancarios. Tu plaza queda reservada y se confirma al recibir la transferencia."
                : "Pago seguro con Stripe: tarjeta, Apple Pay o Google Pay. Si se completan las plazas pasarás a lista de espera y no se te cobrará."}
        </span>
      </div>
    </div>
  );
}
