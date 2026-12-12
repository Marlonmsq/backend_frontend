<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\DashboardFilterRequest;
use App\Support\StudentGroup;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

/**
 * Prácticas profesionales del grupo filtrado. Solo cifras agregadas: nunca empresas, NIT, ciudad, jefes, actividades
 * ni el texto de las apreciaciones (de estas solo se cuenta si existen).
 */
class PracticasController extends DashboardController
{
    /** GET /practicas/resumen — estados, cobertura, duración promedio y evaluaciones registradas. */
    public function resumen(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);
        $hoy = now()->toDateString();

        $fila = $this->internships($group)
            ->selectRaw(
                'COUNT(*) AS total, COUNT(DISTINCT i.student_id) AS estudiantes, '
                .'COUNT(*) FILTER (WHERE i.fecha_inicio > ?) AS por_iniciar, '
                .'COUNT(*) FILTER (WHERE i.fecha_fin < ?) AS finalizada, '
                .'COUNT(*) FILTER (WHERE i.fecha_inicio <= ? AND (i.fecha_fin IS NULL OR i.fecha_fin >= ?)) AS en_curso, '
                // Duración en meses de las que ya iniciaron; las que siguen abiertas cuentan hasta hoy.
                .'AVG((LEAST(COALESCE(i.fecha_fin, ?::date), ?::date) - i.fecha_inicio) / 30.44) FILTER (WHERE i.fecha_inicio <= ?) AS duracion, '
                ."COUNT(*) FILTER (WHERE NULLIF(TRIM(i.apreciacion_jefe), '') IS NOT NULL) AS con_jefe, "
                ."COUNT(*) FILTER (WHERE NULLIF(TRIM(i.apreciacion_asesor), '') IS NOT NULL) AS con_asesor",
                [$hoy, $hoy, $hoy, $hoy, $hoy, $hoy, $hoy],
            )
            ->first();

        $total = (int) $fila->total;
        // El promedio de muy pocas prácticas equivale a la duración de cada una: no se publica.
        $duracionSuprimida = $total > 0 && $total < config('dashboard.min_grupo');

        $porEstado = collect(config('dashboard.estados_practica'))
            ->map(fn (string $etiqueta, string $estado) => [
                'estado' => $estado,
                'etiqueta' => $etiqueta,
                'cantidad' => (int) $fila->{$estado},
            ])
            ->values();

        return $this->respond([
            'total' => $total,
            'estudiantes_con_practica' => [
                'cantidad' => (int) $fila->estudiantes,
                'porcentaje' => StudentGroup::percent((int) $fila->estudiantes, $group->total()),
            ],
            'por_estado' => $porEstado,
            'duracion_promedio_meses' => $duracionSuprimida || $fila->duracion === null ? null : round((float) $fila->duracion, 1),
            'con_evaluacion_jefe' => [
                'cantidad' => (int) $fila->con_jefe,
                'porcentaje' => StudentGroup::percent((int) $fila->con_jefe, $total),
            ],
            'con_evaluacion_asesor' => [
                'cantidad' => (int) $fila->con_asesor,
                'porcentaje' => StudentGroup::percent((int) $fila->con_asesor, $total),
            ],
        ], $group, ['duracion_suprimida' => $duracionSuprimida]);
    }

    /** GET /practicas/por-categoria — prácticas por sector y por tamaño de la empresa, con las que están en curso. */
    public function porCategoria(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);

        return $this->respond([
            'sector' => $this->countBy($group, 'c.sector', 'Sin sector'),
            'tamano' => $this->countBy($group, 'c.tamano', 'Sin tamaño'),
        ], $group);
    }

    /**
     * GET /practicas/por-periodo — para cada semestre (enero-junio = AAAA-1, julio-diciembre = AAAA-2) desde la primera
     * práctica del grupo hasta hoy: cuántas iniciaron y cuántas estuvieron en curso en algún momento del semestre.
     */
    public function porPeriodo(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);
        $ids = $group->ids()->toBase();

        // La subconsulta de estudiantes del grupo se inserta como SQL; sus valores siguen viajando como bindings.
        $sql = sprintf(<<<'SQL'
            WITH practicas AS (
                SELECT fecha_inicio, fecha_fin FROM internships WHERE student_id IN (%s)
            ),
            semestres AS (
                SELECT s::date AS inicio, (s + INTERVAL '6 months' - INTERVAL '1 day')::date AS fin
                FROM generate_series(
                    (SELECT date_trunc('year', MIN(fecha_inicio)) FROM practicas),
                    GREATEST(?::date, (SELECT MAX(fecha_inicio) FROM practicas)),
                    INTERVAL '6 months'
                ) AS s
            )
            SELECT EXTRACT(YEAR FROM s.inicio)::int || '-' || CASE WHEN EXTRACT(MONTH FROM s.inicio) = 1 THEN '1' ELSE '2' END AS periodo,
                   COUNT(p.fecha_inicio) FILTER (WHERE p.fecha_inicio BETWEEN s.inicio AND s.fin) AS iniciadas,
                   COUNT(p.fecha_inicio) FILTER (WHERE p.fecha_fin IS NULL OR p.fecha_fin >= s.inicio) AS en_curso
            FROM semestres s
            LEFT JOIN practicas p ON p.fecha_inicio <= s.fin
            GROUP BY s.inicio
            ORDER BY s.inicio
            SQL, $ids->toSql());

        $filas = DB::select($sql, [...$ids->getBindings(), now()->toDateString()]);

        return $this->respond(
            collect($filas)->map(fn ($fila) => [
                'periodo' => $fila->periodo,
                'iniciadas' => (int) $fila->iniciadas,
                'en_curso' => (int) $fila->en_curso,
            ])->values(),
            $group,
        );
    }

    /** Prácticas del grupo unidas a su empresa. */
    private function internships(StudentGroup $group): Builder
    {
        return DB::table('internships as i')
            ->join('companies as c', 'c.id', '=', 'i.company_id')
            ->whereIn('i.student_id', $group->ids());
    }

    private function countBy(StudentGroup $group, string $columna, string $sinValor): array
    {
        $hoy = now()->toDateString();
        $expresion = "COALESCE(NULLIF(TRIM({$columna}), ''), '{$sinValor}')";

        return $this->internships($group)
            ->selectRaw("{$expresion} AS categoria, COUNT(*) AS cantidad, "
                .'COUNT(*) FILTER (WHERE i.fecha_inicio <= ? AND (i.fecha_fin IS NULL OR i.fecha_fin >= ?)) AS en_curso', [$hoy, $hoy])
            ->groupByRaw($expresion)
            ->orderByDesc('cantidad')
            ->orderBy('categoria')
            ->get()
            ->map(fn ($fila) => ['categoria' => $fila->categoria, 'cantidad' => (int) $fila->cantidad, 'en_curso' => (int) $fila->en_curso])
            ->all();
    }
}
