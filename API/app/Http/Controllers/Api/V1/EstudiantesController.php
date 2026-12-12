<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\DashboardFilterRequest;
use App\Support\StudentGroup;
use Illuminate\Http\JsonResponse;

/** Composición de la población estudiantil: por estado y por cohorte de ingreso. */
class EstudiantesController extends DashboardController
{
    /** GET /estudiantes/por-estado — cuántos estudiantes hay en cada estado (incluye los estados sin estudiantes). */
    public function porEstado(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);
        $total = $group->total();

        $conteos = $group->students()
            ->selectRaw('estado, COUNT(*) AS cantidad')
            ->groupBy('estado')
            ->pluck('cantidad', 'estado');

        $data = collect(config('dashboard.estados_estudiante'))
            ->map(fn (string $etiqueta, string $estado) => [
                'estado' => $estado,
                'etiqueta' => $etiqueta,
                'cantidad' => (int) ($conteos[$estado] ?? 0),
                'porcentaje' => StudentGroup::percent((int) ($conteos[$estado] ?? 0), $total),
            ])
            ->values();

        return $this->respond($data, $group);
    }

    /** GET /estudiantes/por-cohorte — estudiantes de cada cohorte, desglosados por estado, de la más antigua a la más reciente. */
    public function porCohorte(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);
        $estados = array_keys(config('dashboard.estados_estudiante'));

        $filas = $group->students()
            ->selectRaw('cohorte, estado, COUNT(*) AS cantidad')
            ->groupBy('cohorte', 'estado')
            ->orderBy('cohorte')
            ->toBase()
            ->get();

        $data = $filas->groupBy('cohorte')->map(function ($filasCohorte, string $cohorte) use ($estados) {
            $fila = ['cohorte' => $cohorte];
            foreach ($estados as $estado) {
                $fila[$estado] = (int) ($filasCohorte->firstWhere('estado', $estado)->cantidad ?? 0);
            }
            $fila['total'] = (int) $filasCohorte->sum('cantidad');

            return $fila;
        })->values();

        return $this->respond($data, $group, ['estados' => config('dashboard.estados_estudiante')]);
    }
}
