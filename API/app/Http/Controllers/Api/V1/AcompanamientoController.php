<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\DashboardFilterRequest;
use App\Support\Periodos;
use App\Support\StudentGroup;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

/**
 * Acompañamiento: tutores asignados, tutorías y solicitudes al comité. Es información sensible, así que se suprime en
 * grupos pequeños y nunca incluye motivos, observaciones, mensajes, descripciones ni quién es el tutor.
 */
class AcompanamientoController extends DashboardController
{
    /** GET /acompanamiento/resumen — cobertura de tutores y tutorías, y solicitudes de tutor por estado. */
    public function resumen(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);

        if ($group->isTooSmallForSensitiveData()) {
            return $this->suppressed($group);
        }

        $conTutor = DB::table('tutor_assignments')->whereIn('student_id', $group->ids())->distinct()->count('student_id');

        $tutorias = DB::table('tutorships')
            ->whereIn('student_id', $group->ids())
            ->whereNull('deleted_at')
            ->selectRaw('COUNT(*) AS total, COUNT(DISTINCT student_id) AS estudiantes')
            ->first();

        $solicitudes = DB::table('tutor_requests')
            ->whereIn('student_id', $group->ids())
            ->selectRaw('estado, COUNT(*) AS cantidad')
            ->groupBy('estado')
            ->pluck('cantidad', 'estado');

        $estados = config('dashboard.estados_solicitud_tutor');

        return $this->respond([
            'estudiantes_con_tutor' => [
                'cantidad' => $conTutor,
                'porcentaje' => StudentGroup::percent($conTutor, $group->total()),
            ],
            'estudiantes_con_tutoria' => [
                'cantidad' => (int) $tutorias->estudiantes,
                'porcentaje' => StudentGroup::percent((int) $tutorias->estudiantes, $group->total()),
            ],
            'tutorias_total' => (int) $tutorias->total,
            'solicitudes_tutor' => collect(array_keys($estados))
                ->merge($solicitudes->keys()->diff(array_keys($estados)))
                ->map(fn (string $estado) => [
                    'estado' => $estado,
                    'etiqueta' => $estados[$estado] ?? ucfirst(str_replace('_', ' ', $estado)),
                    'cantidad' => (int) ($solicitudes[$estado] ?? 0),
                ])
                ->values(),
        ], $group, ['suprimido' => false]);
    }

    /** GET /acompanamiento/tutorias-por-periodo — tutorías y estudiantes atendidos por semestre, sin huecos. */
    public function tutoriasPorPeriodo(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);

        if ($group->isTooSmallForSensitiveData()) {
            return $this->suppressed($group);
        }

        $periodo = Periodos::sql('fecha');

        $conteos = DB::table('tutorships')
            ->whereIn('student_id', $group->ids())
            ->whereNull('deleted_at')
            ->selectRaw("{$periodo} AS periodo, COUNT(*) AS tutorias, COUNT(DISTINCT student_id) AS estudiantes")
            ->groupByRaw($periodo)
            ->get()
            ->keyBy('periodo');

        $data = $conteos->isEmpty() ? [] : collect(Periodos::entre($conteos->keys()->min(), $conteos->keys()->max()))
            ->map(fn (string $p) => [
                'periodo' => $p,
                'tutorias' => (int) ($conteos[$p]->tutorias ?? 0),
                'estudiantes' => (int) ($conteos[$p]->estudiantes ?? 0),
            ])
            ->all();

        return $this->respond($data, $group, ['suprimido' => false]);
    }

    /** GET /acompanamiento/solicitudes — solicitudes al comité por tipo y estado (o decisión, si ya se resolvieron). */
    public function solicitudes(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);

        if ($group->isTooSmallForSensitiveData()) {
            return $this->suppressed($group);
        }

        $estados = config('dashboard.estados_solicitud');
        $estado = "CASE WHEN r.estado IN ('radicada', 'en_revision') THEN r.estado "
            ."WHEN r.decision IN ('aprobada', 'rechazada', 'aplazada') THEN r.decision ELSE 'con_decision' END";

        $conteos = DB::table('requests as r')
            ->whereIn('r.student_id', $group->ids())
            ->whereNull('r.deleted_at')
            ->selectRaw("r.request_type_id, {$estado} AS estado, COUNT(*) AS cantidad")
            ->groupByRaw("r.request_type_id, {$estado}")
            ->get();

        $data = DB::table('request_types')->orderBy('id')->get(['id', 'nombre'])
            ->map(function ($tipo) use ($conteos, $estados) {
                $fila = ['tipo' => $tipo->nombre];
                foreach (array_keys($estados) as $clave) {
                    $fila[$clave] = (int) $conteos->where('request_type_id', $tipo->id)->where('estado', $clave)->sum('cantidad');
                }
                $fila['total'] = (int) $conteos->where('request_type_id', $tipo->id)->sum('cantidad');

                return $fila;
            })
            ->sortByDesc('total')
            ->values();

        return $this->respond($data, $group, ['suprimido' => false, 'estados_solicitud' => $estados]);
    }
}
