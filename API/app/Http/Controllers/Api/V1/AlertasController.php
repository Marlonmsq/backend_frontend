<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\DashboardFilterRequest;
use App\Models\Alert;
use Illuminate\Http\JsonResponse;

/**
 * Alertas tempranas por tipo. Es información sensible (factores de riesgo): solo se publican conteos agregados y
 * nunca si el grupo filtrado es menor que dashboard.min_grupo.
 */
class AlertasController extends DashboardController
{
    public function porTipo(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);

        if ($group->isTooSmallForSensitiveData()) {
            return $this->suppressed($group);
        }

        $conteos = Alert::query()
            ->whereIn('student_id', $group->ids())
            ->selectRaw('tipo, COUNT(*) FILTER (WHERE NOT atendida) AS abiertas, COUNT(*) FILTER (WHERE atendida) AS atendidas, COUNT(DISTINCT student_id) AS estudiantes')
            ->groupBy('tipo')
            ->toBase()
            ->get()
            ->keyBy('tipo');

        $tipos = config('dashboard.tipos_alerta');

        // Tipos del catálogo primero (aunque estén en cero) y después cualquier tipo nuevo que aparezca en la base.
        $data = collect(array_keys($tipos))
            ->merge($conteos->keys()->diff(array_keys($tipos)))
            ->map(fn (string $tipo) => [
                'tipo' => $tipo,
                'etiqueta' => $tipos[$tipo] ?? ucfirst(str_replace('_', ' ', $tipo)),
                'abiertas' => (int) ($conteos[$tipo]->abiertas ?? 0),
                'atendidas' => (int) ($conteos[$tipo]->atendidas ?? 0),
                'estudiantes' => (int) ($conteos[$tipo]->estudiantes ?? 0),
            ])
            ->sortByDesc(fn (array $fila) => $fila['abiertas'] + $fila['atendidas'])
            ->values();

        return $this->respond($data, $group, ['suprimido' => false]);
    }
}
