<?php

namespace App\Support;

use App\Models\Student;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Facades\DB;

/**
 * El grupo de estudiantes que describen los filtros del dashboard (cohorte y estado). Cada endpoint calcula sus
 * estadísticas sobre este grupo, de modo que todos los gráficos hablan de las mismas personas.
 */
class StudentGroup
{
    private ?int $total = null;

    public function __construct(private readonly array $filtros = []) {}

    /** Consulta Eloquent de los estudiantes del grupo. */
    public function students(): Builder
    {
        return Student::query()
            ->when($this->filtros['cohorte'] ?? null, fn (Builder $q, string $cohorte) => $q->where('cohorte', $cohorte))
            ->when($this->filtros['estado'] ?? null, fn (Builder $q, string $estado) => $q->where('estado', $estado));
    }

    /** Subconsulta con solo los id, para usar en whereIn sin traer filas a PHP. */
    public function ids(): Builder
    {
        return $this->students()->select('students.id');
    }

    public function total(): int
    {
        return $this->total ??= $this->students()->count();
    }

    /**
     * El registro académico más reciente de cada estudiante del grupo (por fecha de inicio del periodo).
     * Usa DISTINCT ON de PostgreSQL. Columnas: student_id, papa, porcentaje_avance.
     */
    public function latestRecords(): QueryBuilder
    {
        $latest = DB::table('academic_records as ar')
            ->join('academic_terms as t', 't.id', '=', 'ar.term_id')
            ->whereIn('ar.student_id', $this->ids())
            ->selectRaw('DISTINCT ON (ar.student_id) ar.student_id, ar.papa, ar.porcentaje_avance')
            ->orderBy('ar.student_id')
            ->orderByDesc('t.fecha_inicio');

        return DB::query()->fromSub($latest, 'ultimo');
    }

    /**
     * ¿El grupo es tan pequeño que publicar cifras sensibles podría identificar a alguien? Un grupo vacío no lo es:
     * simplemente no hay datos.
     */
    public function isTooSmallForSensitiveData(): bool
    {
        $total = $this->total();

        return $total > 0 && $total < config('dashboard.min_grupo');
    }

    /** Porcentaje con un decimal; 0 si el denominador es 0. */
    public static function percent(int|float $parte, int|float $total): float
    {
        return $total > 0 ? round($parte * 100 / $total, 1) : 0.0;
    }

    public function filtros(): array
    {
        return $this->filtros;
    }
}
