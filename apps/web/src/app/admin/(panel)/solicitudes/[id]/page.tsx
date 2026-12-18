import Link from "next/link";
import { notFound } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { Tarjeta } from "@/components/admin/tarjeta";
import { ESTADOS, TIPOS_EVENTO, fechaHora } from "../comun";
import { Revision } from "./revision";

function Dato({ t, v }: { t: string; v: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-[11px] font-semibold tracking-[0.08em] text-gris-oscuro uppercase">{t}</dt>
      <dd className="m-0 text-[15px]">{v || <span className="text-gris-oscuro">—</span>}</dd>
    </div>
  );
}

export const metadata = { title: "Solicitud · Panel · SIX2SIX" };

export default async function Solicitud({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") notFound();
  const supabase = await crearClienteServidor();
  const { data: s } = await supabase.from("solicitudes_admision").select("*").eq("id", id).maybeSingle();
  if (!s) notFound();
  const [{ data: revisor }, { data: invitacion }, { data: otras }] = await Promise.all([
    s.revisada_por ? supabase.from("perfiles").select("nombre, apellidos, email").eq("id", s.revisada_por).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("invitaciones").select("nivel, enviada_en, aceptada_en, created_at").eq("solicitud_id", s.id).maybeSingle(),
    supabase.from("solicitudes_admision").select("id, created_at, estado").ilike("email", s.email).neq("id", s.id).order("created_at", { ascending: false }),
  ]);


  return (
    <div className="flex max-w-[1100px] flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/admin/solicitudes" className="text-[13px] font-semibold text-gris-oscuro hover:text-negro">
          ← Solicitudes
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="titulo text-3xl">
            {s.nombre} {s.apellidos}
          </h1>
          <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${ESTADOS[s.estado]?.clase ?? ""}`}>{ESTADOS[s.estado]?.t ?? s.estado}</span>
        </div>
        <p className="text-[13px] text-gris-oscuro">Recibida el {fechaHora(s.created_at)}</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <Tarjeta titulo="Candidato">
            <dl className="m-0 grid gap-5 sm:grid-cols-2">
              <Dato t="Nombre" v={`${s.nombre} ${s.apellidos}`} />
              <Dato
                t="Email"
                v={
                  <a href={`mailto:${s.email}`} className="text-verde-texto underline">
                    {s.email}
                  </a>
                }
              />
              <Dato
                t="Teléfono"
                v={
                  <a href={`tel:${s.telefono.replace(/\s/g, "")}`} className="text-verde-texto underline">
                    {s.telefono}
                  </a>
                }
              />
              <Dato t="Población" v={s.poblacion} />
            </dl>
          </Tarjeta>
          <Tarjeta titulo="Su deportivo y su entrada">
            <dl className="m-0 grid gap-5 sm:grid-cols-2">
              <Dato t="Deportivo" v={[s.coche_marca, s.coche_modelo].filter(Boolean).join(" ")} />
              <Dato t="Año" v={s.coche_anio} />
              <Dato t="Le presenta" v={s.padrino} />
              <Dato t="Tipos de evento que le interesan" v={(s.eventos_interes ?? []).map((e: string) => TIPOS_EVENTO[e] ?? e).join(", ")} />
              <Dato t="Privacidad" v={s.acepta_privacidad ? "Aceptada" : "No aceptada"} />
              <Dato t="Comunicaciones" v={s.acepta_marketing ? "Acepta recibirlas" : "No"} />
            </dl>
          </Tarjeta>
          {otras && otras.length > 0 && (
            <Tarjeta titulo="Otras solicitudes con este email">
              <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[13px]">
                {otras.map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/solicitudes/${o.id}`} className="font-semibold underline">
                      {fechaHora(o.created_at)}
                    </Link>{" "}
                    · {ESTADOS[o.estado]?.t ?? o.estado}
                  </li>
                ))}
              </ul>
            </Tarjeta>
          )}
        </div>

        <Revision
          id={s.id}
          estado={s.estado}
          nivel={s.nivel_propuesto}
          motivo={s.motivo_rechazo ?? ""}
          notas={s.notas_internas ?? ""}
          revisada={
            s.revisada_en
              ? `${fechaHora(s.revisada_en)}${revisor ? ` · ${[revisor.nombre, revisor.apellidos].filter(Boolean).join(" ") || revisor.email}` : ""}`
              : ""
          }
          invitacion={
            invitacion
              ? invitacion.aceptada_en
                ? `Aceptada el ${fechaHora(invitacion.aceptada_en)}`
                : invitacion.enviada_en
                  ? `Enviada el ${fechaHora(invitacion.enviada_en)}`
                  : "Preparada, pendiente de enviar"
              : ""
          }
        />
      </div>
    </div>
  );
}
