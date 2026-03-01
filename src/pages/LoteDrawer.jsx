import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export default function LoteDrawer({ open, onOpenChange, lote, anio, mes, onGoSimulador, apiBase }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !lote) return;
    setLoading(true);
    fetch(`${apiBase}/parcelas/${encodeURIComponent(lote)}/detalle?anio=${anio}&mes=${mes}`)
      .then(r => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [open, lote, anio, mes, apiBase]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[520px] sm:w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between gap-3">
            <div>
              <div className="text-lg font-semibold">Lote {lote}</div>
              <div className="text-sm text-muted-foreground">
                {anio}-{String(mes).padStart(2,"0")}
              </div>
            </div>
            <Button onClick={() => onGoSimulador({ lote, anio, mes })}>
              Ir al simulador
            </Button>
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4">
          {loading && <div className="text-sm text-muted-foreground">Cargando…</div>}
          {!loading && !data && <div className="text-sm text-muted-foreground">Sin datos.</div>}

          {data && (
            <Tabs defaultValue="suelos" className="mt-2">
              <TabsList className="grid grid-cols-5 w-full">
                <TabsTrigger value="suelos">Suelos</TabsTrigger>
                <TabsTrigger value="prod">Producción</TabsTrigger>
                <TabsTrigger value="alert">Alertas</TabsTrigger>
                <TabsTrigger value="cost">Costos</TabsTrigger>
                <TabsTrigger value="plan">Plan</TabsTrigger>
              </TabsList>

              <TabsContent value="suelos" className="mt-4 space-y-2 text-sm">
                <InfoRow label="pH" value={data?.suelos?.ph} />
                <InfoRow label="MO" value={data?.suelos?.mo} />
                <InfoRow label="Textura" value={data?.suelos?.textura} />
                <InfoRow label="K" value={data?.suelos?.k} />
                <InfoRow label="Ca" value={data?.suelos?.ca} />
                <InfoRow label="Mg" value={data?.suelos?.mg} />
              </TabsContent>

              <TabsContent value="prod" className="mt-4 space-y-2 text-sm">
                <InfoRow label="Lbs" value={data?.produccion?.lbs} />
                <InfoRow label="Racimos" value={data?.produccion?.racimos} />
                <InfoRow label="Peso prom." value={data?.produccion?.peso_prom} />
              </TabsContent>

              <TabsContent value="alert" className="mt-4">
                {(data?.alertas?.length ?? 0) === 0 ? (
                  <div className="text-sm text-muted-foreground">Sin alertas.</div>
                ) : (
                  <div className="space-y-2">
                    {data.alertas.map((a, idx) => (
                      <div key={idx} className="rounded-xl border p-3 text-sm">
                        <div className="font-medium">{a.tipo} — {a.nivel}</div>
                        <div className="text-muted-foreground">{a.mensaje}</div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="cost" className="mt-4 space-y-2 text-sm">
                <InfoRow label="Costo/ha" value={data?.plan_vigente?.costo_total_ha} />
                <InfoRow label="Costo/lote" value={data?.plan_vigente?.costo_total_lote} />
                <InfoRow label="Apps/mes" value={data?.plan_vigente?.apps_mes} />
              </TabsContent>

              <TabsContent value="plan" className="mt-4 space-y-2 text-sm">
                <InfoRow label="Estado" value={data?.plan_vigente?.estado} />
                <InfoRow label="Vigente" value={String(!!data?.plan_vigente?.es_vigente)} />
                <InfoRow label="Versión" value={data?.plan_vigente?.version} />
                <div className="rounded-xl border p-3">
                  <div className="font-medium mb-2">Dosis (kg/ha)</div>
                  <InfoRow label="Urea" value={data?.plan_vigente?.urea_kg_ha} />
                  <InfoRow label="MAP" value={data?.plan_vigente?.map_kg_ha} />
                  <InfoRow label="KCl" value={data?.plan_vigente?.kcl_kg_ha} />
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="text-muted-foreground">{label}</div>
      <div className="font-medium">{value ?? "-"}</div>
    </div>
  );
}
