import { useEffect, useState } from "react"
import { FolderKanban, Pencil, RotateCcw } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { AttachmentsSection } from "@/features/attachments/components/AttachmentsSection"
import { ProjectHoursTab } from "@/features/projects/components/tabs/ProjectHoursTab"
import { ProjectMembersTab } from "@/features/projects/components/tabs/ProjectMembersTab"
import { ProjectMilestonesTab } from "@/features/projects/components/tabs/ProjectMilestonesTab"
import { ProjectSummaryTab } from "@/features/projects/components/tabs/ProjectSummaryTab"
import { ProjectTasksTab } from "@/features/projects/components/tabs/ProjectTasksTab"
import { mensajeProyectoError } from "@/features/projects/services/project-api"
import { obtenerProyecto } from "@/features/projects/services/proyecto.service"
import type {
  Proyecto,
  ProyectoDetalle,
} from "@/features/projects/types/project"
import {
  ESTADO_PROYECTO_BADGE_CLASS,
  ESTADO_PROYECTO_LABELS,
} from "@/features/projects/utils/project-display"
import type { UsuarioLista } from "@/services/usuario.service"

interface ProjectDetailDialogProps {
  proyectoId: number | null
  open: boolean
  usuarios: UsuarioLista[]
  puedeEditar: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (proyecto: Proyecto) => void
  onReactivar: (proyectoId: number) => void
  reloadToken?: number
  onProjectChanged: () => void
}

export function ProjectDetailDialog({
  proyectoId,
  open,
  usuarios,
  puedeEditar,
  onOpenChange,
  onEdit,
  onReactivar,
  reloadToken = 0,
  onProjectChanged,
}: ProjectDetailDialogProps) {
  const [proyecto, setProyecto] = useState<ProyectoDetalle | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!open || proyectoId === null) return

    let cancelado = false

    async function cargar() {
      setLoading(true)
      setError(null)
      try {
        const detalle = await obtenerProyecto(proyectoId!)
        if (!cancelado) setProyecto(detalle)
      } catch (err) {
        if (!cancelado) {
          setProyecto(null)
          setError(mensajeProyectoError(err))
        }
      } finally {
        if (!cancelado) setLoading(false)
      }
    }

    void cargar()

    return () => {
      cancelado = true
    }
  }, [open, proyectoId, reloadKey, reloadToken])

  const refrescar = () => {
    setReloadKey((key) => key + 1)
    onProjectChanged()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[min(92vh,880px)] max-h-[min(92vh,880px)] w-[min(96vw,1600px)] max-w-none flex-col gap-0 overflow-hidden rounded-[28px] border border-white/50 bg-[radial-gradient(circle_at_top_left,_rgba(123,64,163,0.22),transparent_32%),radial-gradient(circle_at_top_right,_rgba(6,182,212,0.18),transparent_30%),linear-gradient(135deg,_rgba(255,255,255,0.96),_rgba(245,237,255,0.9),_rgba(233,248,255,0.88))] p-0 shadow-[0_30px_90px_rgba(91,36,128,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,_rgba(123,64,163,0.28),transparent_32%),radial-gradient(circle_at_top_right,_rgba(6,182,212,0.2),transparent_30%),linear-gradient(135deg,_rgba(17,11,28,0.97),_rgba(15,23,42,0.97),_rgba(17,24,39,0.95))] sm:max-w-none">
        <DialogHeader className="relative shrink-0 overflow-hidden border-b border-border/80 px-5 pb-4 pt-5 sm:px-6">
          <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,var(--primary-600),var(--primary-500),var(--secondary-500))]" />
          <div className="flex flex-wrap items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--primary-600),var(--primary-500))] text-white shadow-[0_12px_24px_rgba(109,40,217,0.28)]">
              <FolderKanban aria-hidden="true" className="size-6" />
            </div>
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {proyecto ? proyecto.nombre : "Detalle del proyecto"}
              </DialogTitle>
              <DialogDescription className="mt-1 flex flex-wrap items-center gap-2 text-sm leading-6 text-muted-foreground">
                {proyecto ? (
                  <>
                    <span className="font-mono">{proyecto.codigo}</span>
                    <Badge
                      className={ESTADO_PROYECTO_BADGE_CLASS[proyecto.estado]}
                    >
                      {ESTADO_PROYECTO_LABELS[proyecto.estado]}
                    </Badge>
                  </>
                ) : (
                  "Consulta la información y los subrecursos del proyecto."
                )}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {loading && !proyecto ? (
          <div className="flex flex-1 items-center justify-center p-10 text-sm text-muted-foreground">
            Cargando proyecto...
          </div>
        ) : error ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
            <p className="text-sm text-destructive">{error}</p>
            <Button
              type="button"
              size="sm"
              disabled={proyectoId === null}
              onClick={() => {
                if (proyectoId !== null) onReactivar(proyectoId)
              }}
              className="h-9 rounded-xl bg-[linear-gradient(135deg,var(--primary-600),var(--primary-500))] px-3 text-xs font-semibold text-white shadow-[0_12px_24px_rgba(109,40,217,0.28)] hover:brightness-110"
            >
              <RotateCcw aria-hidden="true" className="size-3.5" />
              Reactivar
            </Button>
          </div>
        ) : proyecto ? (
          <Tabs
            key={proyecto.id}
            defaultValue="resumen"
            className="flex min-h-0 flex-1 flex-col gap-0"
          >
            <div className="shrink-0 overflow-x-auto border-b border-border/80 px-4 py-2.5 sm:px-6">
              <TabsList
                variant="line"
                aria-label="Secciones del detalle del proyecto"
                className="w-max gap-1"
              >
                <TabsTrigger value="resumen" className="shrink-0 px-3">
                  Resumen
                </TabsTrigger>
                <TabsTrigger value="miembros" className="shrink-0 px-3">
                  Miembros ({proyecto.miembros.length})
                </TabsTrigger>
                <TabsTrigger value="tareas" className="shrink-0 px-3">
                  Tareas
                </TabsTrigger>
                <TabsTrigger value="hitos" className="shrink-0 px-3">
                  Hitos
                </TabsTrigger>
                <TabsTrigger value="horas" className="shrink-0 px-3">
                  Horas
                </TabsTrigger>
                <TabsTrigger value="adjuntos" className="shrink-0 px-3">
                  Adjuntos
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-6 sm:p-8">
              <TabsContent value="resumen" className="m-0">
                <ProjectSummaryTab proyecto={proyecto} />
              </TabsContent>
              <TabsContent value="miembros" className="m-0">
                <ProjectMembersTab
                  proyecto={proyecto}
                  usuarios={usuarios}
                  puedeEditar={puedeEditar}
                  onRefresh={refrescar}
                />
              </TabsContent>
              <TabsContent value="tareas" className="m-0">
                <ProjectTasksTab
                  proyecto={proyecto}
                  puedeEditar={puedeEditar}
                  onRefresh={refrescar}
                />
              </TabsContent>
              <TabsContent value="hitos" className="m-0">
                <ProjectMilestonesTab
                  proyecto={proyecto}
                  puedeEditar={puedeEditar}
                  onRefresh={refrescar}
                />
              </TabsContent>
              <TabsContent value="horas" className="m-0">
                <ProjectHoursTab
                  proyecto={proyecto}
                  puedeEditar={puedeEditar}
                  onRefresh={refrescar}
                />
              </TabsContent>
              <TabsContent value="adjuntos" className="m-0">
                <AttachmentsSection
                  entidadTipo="PROYECTO"
                  entidadId={String(proyecto.id)}
                />
              </TabsContent>
            </div>
          </Tabs>
        ) : null}

        <DialogFooter className="m-0 shrink-0 rounded-none border-t border-border/80 bg-transparent p-0">
          <div className="flex w-full justify-end gap-2 px-5 py-4 sm:px-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-9 rounded-xl border border-white/70 bg-white/70 px-3 text-xs font-semibold shadow-sm hover:bg-white/90 dark:border-white/10 dark:bg-slate-900/60 dark:hover:bg-slate-900/80"
            >
              Cerrar
            </Button>
            {proyecto && (!proyecto.activo || puedeEditar) ? (
              <Button
                type="button"
                onClick={() => onEdit(proyecto)}
                className="h-9 rounded-xl bg-[linear-gradient(135deg,var(--primary-600),var(--primary-500))] px-3 text-xs font-semibold text-white shadow-[0_12px_24px_rgba(109,40,217,0.28)] hover:brightness-110"
              >
                {proyecto.activo ? (
                  <Pencil aria-hidden="true" className="size-3.5" />
                ) : (
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                )}
                {proyecto.activo ? "Editar" : "Reactivar"}
              </Button>
            ) : null}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
