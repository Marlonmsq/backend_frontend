<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\DashboardFilterRequest;
use App\Support\StudentGroup;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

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

    /**
     * GET /rendimiento/saber-pro — distribución del puntaje global de Saber Pro con el resultado más reciente de cada
     * estudiante. Con menos de min_grupo resultados cada barra describiría a una persona: no se publica nada.
     */
    public function saberPro(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);
        $rangos = config('dashboard.rangos_saber_pro');

        $ultimos = DB::table('saber_pro_results')
            ->whereIn('student_id', $group->ids())
            ->whereNotNull('puntaje_global')
            ->selectRaw('DISTINCT ON (student_id) student_id, puntaje_global')
            ->orderBy('student_id')
            ->orderByDesc('fecha_presentacion');

        $columnas = ['COUNT(*) AS estudiantes', 'AVG(puntaje_global) AS promedio'];
        $bindings = [];
        foreach ($rangos as $i => [$desde, $hasta]) {
            $columnas[] = "COUNT(*) FILTER (WHERE puntaje_global >= ? AND puntaje_global < ?) AS r{$i}";
            array_push($bindings, $desde, $hasta);
        }

        $fila = DB::query()->fromSub($ultimos, 'ultimo')->selectRaw(implode(', ', $columnas), $bindings)->first();
        $estudiantes = (int) $fila->estudiantes;

        if ($estudiantes > 0 && $estudiantes < config('dashboard.min_grupo')) {
            return $this->suppressed($group);
        }

        return $this->respond([
            'estudiantes_con_resultado' => [
                'cantidad' => $estudiantes,
                'porcentaje' => StudentGroup::percent($estudiantes, $group->total()),
            ],
            'promedio' => $estudiantes > 0 ? round((float) $fila->promedio, 1) : null,
            'rangos' => collect($rangos)->map(fn (array $rango, int $i) => [
                'rango' => $rango[2],
                'desde' => $rango[0],
                'hasta' => min($rango[1], 300),
                'cantidad' => (int) $fila->{"r{$i}"},
            ])->values(),
        ], $group, ['suprimido' => false]);
    }
}
