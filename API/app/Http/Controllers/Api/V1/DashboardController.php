<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\DashboardFilterRequest;
use App\Support\StudentGroup;
use Illuminate\Http\JsonResponse;

/**
 * Base de los controladores del dashboard. Todas las respuestas tienen la forma
 * {"data": ..., "meta": {"filtros": {...}, "total_estudiantes": N, "generado_en": "..."}}.
 */
abstract class DashboardController extends Controller
{
    protected function group(DashboardFilterRequest $request): StudentGroup
    {
        return new StudentGroup($request->filtros());
    }

    protected function respond(mixed $data, StudentGroup $group, array $meta = []): JsonResponse
    {
        return response()->json([
            'data' => $data,
            'meta' => [
                'filtros' => (object) $group->filtros(),
                'total_estudiantes' => $group->total(),
                'generado_en' => now()->toIso8601String(),
            ] + $meta,
        ]);
    }

    /** Respuesta para datos sensibles cuando el grupo filtrado es demasiado pequeño. */
    protected function suppressed(StudentGroup $group): JsonResponse
    {
        return $this->respond([], $group, [
            'suprimido' => true,
            'motivo' => 'El grupo filtrado tiene menos de '.config('dashboard.min_grupo').' estudiantes; '
                .'para proteger su privacidad no se muestran estas cifras.',
        ]);
    }

    /** Convierte un valor numérico de la base (texto o null) a float con dos decimales, o null. */
    protected static function decimal(mixed $valor): ?float
    {
        return $valor === null ? null : round((float) $valor, 2);
    }
}
