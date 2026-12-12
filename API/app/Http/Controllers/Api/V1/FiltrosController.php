<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AcademicTerm;
use App\Models\Student;
use Illuminate\Http\JsonResponse;

/** Valores disponibles para los filtros del dashboard (cohortes, estados y periodos con datos). */
class FiltrosController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $estados = collect(config('dashboard.estados_estudiante'))
            ->map(fn (string $etiqueta, string $valor) => ['valor' => $valor, 'etiqueta' => $etiqueta])
            ->values();

        return response()->json([
            'data' => [
                'cohortes' => Student::query()->distinct()->orderByDesc('cohorte')->pluck('cohorte'),
                'estados' => $estados,
                'periodos' => AcademicTerm::query()->whereHas('academicRecords')->orderBy('fecha_inicio')->pluck('codigo'),
            ],
            'meta' => ['generado_en' => now()->toIso8601String()],
        ]);
    }
}
