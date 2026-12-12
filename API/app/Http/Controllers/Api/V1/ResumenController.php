<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\DashboardFilterRequest;
use App\Models\Alert;
use App\Models\Experience;
use App\Models\Internship;
use App\Models\Thesis;
use App\Support\StudentGroup;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

/** Indicadores clave (KPI) del grupo filtrado. */
class ResumenController extends DashboardController
{
    public function __invoke(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);
        $total = $group->total();

        $enRiesgo = $group->students()->where('estado', 'en_riesgo')->count();

        $rendimiento = $group->latestRecords()
            ->selectRaw('AVG(papa) AS papa, AVG(porcentaje_avance) AS avance, COUNT(*) FILTER (WHERE papa < ?) AS bajo', [config('dashboard.papa_alerta')])
            ->first();

        $conExperiencias = Experience::query()
            ->whereIn('student_id', $group->ids())
            ->where('validada', true)
            ->distinct()
            ->count('student_id');

        $hoy = now()->toDateString();

        // En un grupo muy pequeño los promedios y las alertas describirían a personas concretas: no se publican.
        $suprimido = $group->isTooSmallForSensitiveData();

        return $this->respond([
            'total_estudiantes' => $total,
            'en_riesgo' => ['cantidad' => $enRiesgo, 'porcentaje' => StudentGroup::percent($enRiesgo, $total)],
            'papa_promedio' => $suprimido ? null : self::decimal($rendimiento->papa),
            'papa_bajo_umbral' => [
                'umbral' => config('dashboard.papa_alerta'),
                'cantidad' => (int) $rendimiento->bajo,
                'porcentaje' => StudentGroup::percent((int) $rendimiento->bajo, $total),
            ],
            'avance_promedio' => $suprimido ? null : self::decimal($rendimiento->avance),
            'alertas_abiertas' => $suprimido ? null : Alert::query()
                ->whereIn('student_id', $group->ids())
                ->where('atendida', false)
                ->count(),
            'con_experiencias_validadas' => [
                'cantidad' => $conExperiencias,
                'porcentaje' => StudentGroup::percent($conExperiencias, $total),
            ],
            'trabajos_grado_en_curso' => Thesis::query()
                ->whereIn('student_id', $group->ids())
                ->whereIn('estado', ['en_desarrollo', 'en_evaluacion'])
                ->count(),
            'practicas_activas' => Internship::query()
                ->whereIn('student_id', $group->ids())
                ->where('fecha_inicio', '<=', $hoy)
                ->where(fn (Builder $q) => $q->whereNull('fecha_fin')->orWhere('fecha_fin', '>=', $hoy))
                ->count(),
        ], $group, ['suprimido' => $suprimido]);
    }
}
