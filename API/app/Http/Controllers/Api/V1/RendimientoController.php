<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\DashboardFilterRequest;
use Illuminate\Http\JsonResponse;

/** Rendimiento académico agregado a partir del registro académico más reciente de cada estudiante. */
class RendimientoController extends DashboardController
{
    /**
     * GET /rendimiento/por-cohorte — PAPA y avance promedio de cada cohorte de ingreso, de la más antigua a la más
     * reciente. Permite ver si las cohortes avanzan al ritmo esperado y cuáles tienen rendimiento más bajo.
     */
    public function porCohorte(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);

        $data = $group->latestRecords()
            ->join('students as s', 's.id', '=', 'ultimo.student_id')
            ->groupBy('s.cohorte')
            ->orderBy('s.cohorte')
            ->selectRaw('s.cohorte, COUNT(*) AS estudiantes, AVG(ultimo.papa) AS papa, AVG(ultimo.porcentaje_avance) AS avance')
            ->get()
            ->map(function ($fila) {
                // El promedio de una cohorte con muy pocos estudiantes equivale a sus notas individuales: no se publica.
                $suprimido = $fila->estudiantes < config('dashboard.min_grupo');

                return [
                    'cohorte' => $fila->cohorte,
                    'estudiantes' => (int) $fila->estudiantes,
                    'papa_promedio' => $suprimido ? null : self::decimal($fila->papa),
                    'avance_promedio' => $suprimido ? null : self::decimal($fila->avance),
                    'suprimido' => $suprimido,
                ];
            });

        return $this->respond($data, $group, ['papa_alerta' => config('dashboard.papa_alerta')]);
    }

    /** GET /rendimiento/distribucion-papa — cuántos estudiantes hay en cada rango de PAPA según su registro más reciente. */
    public function distribucionPapa(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);
        $rangos = config('dashboard.rangos_papa');

        // Un solo recorrido: un COUNT(*) FILTER por rango.
        $columnas = [];
        $bindings = [];
        foreach ($rangos as $i => [$desde, $hasta]) {
            $columnas[] = "COUNT(*) FILTER (WHERE papa >= ? AND papa < ?) AS r{$i}";
            array_push($bindings, $desde, $hasta);
        }

        $conteos = $group->latestRecords()->selectRaw(implode(', ', $columnas), $bindings)->first();

        $data = collect($rangos)->map(fn (array $rango, int $i) => [
            'rango' => $rango[2],
            'desde' => $rango[0],
            'hasta' => min($rango[1], 5.0),
            'cantidad' => (int) $conteos->{"r{$i}"},
            'bajo_umbral' => $rango[1] <= config('dashboard.papa_alerta'),
        ])->values();

        return $this->respond($data, $group, ['papa_alerta' => config('dashboard.papa_alerta')]);
    }
}
