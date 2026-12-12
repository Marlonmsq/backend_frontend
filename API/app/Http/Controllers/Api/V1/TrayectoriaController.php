<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\DashboardFilterRequest;
use App\Models\ExperienceType;
use App\Models\Internship;
use App\Models\Thesis;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

/** Trayectoria más allá del historial académico: experiencias formativas, trabajos de grado y prácticas. */
class TrayectoriaController extends DashboardController
{
    /**
     * GET /trayectoria/experiencias — experiencias por categoría (investigación, vinculación, eventos…). Las rechazadas
     * no cuentan; «pendientes» son las que aún no valida Coordinación.
     */
    public function experiencias(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);

        $conteos = DB::table('experiences as e')
            ->join('experience_types as et', 'et.id', '=', 'e.experience_type_id')
            ->whereIn('e.student_id', $group->ids())
            ->whereNull('e.motivo_rechazo')
            ->groupBy('et.categoria')
            ->selectRaw('et.categoria, COUNT(*) FILTER (WHERE e.validada) AS validadas, COUNT(*) FILTER (WHERE NOT e.validada) AS pendientes, COUNT(DISTINCT e.student_id) AS estudiantes')
            ->get()
            ->keyBy('categoria');

        // Todas las categorías del catálogo, aunque no tengan experiencias, para que el gráfico muestre siempre los mismos ejes.
        $data = ExperienceType::query()->distinct()->orderBy('categoria')->pluck('categoria')
            ->map(fn (string $categoria) => [
                'categoria' => $categoria,
                'validadas' => (int) ($conteos[$categoria]->validadas ?? 0),
                'pendientes' => (int) ($conteos[$categoria]->pendientes ?? 0),
                'estudiantes' => (int) ($conteos[$categoria]->estudiantes ?? 0),
            ])
            ->values();

        return $this->respond($data, $group);
    }

    /** GET /trayectoria/grado-y-practicas — trabajos de grado por modalidad y estado; prácticas por sector de la empresa. */
    public function gradoYPracticas(DashboardFilterRequest $request): JsonResponse
    {
        $group = $this->group($request);
        $estados = config('dashboard.estados_grado');
        $modalidades = config('dashboard.modalidades_grado');

        $tesis = Thesis::query()
            ->whereIn('student_id', $group->ids())
            ->selectRaw('modalidad, estado, COUNT(*) AS cantidad')
            ->groupBy('modalidad', 'estado')
            ->toBase()
            ->get();

        $trabajosGrado = collect(array_keys($modalidades))
            ->merge($tesis->pluck('modalidad')->unique()->diff(array_keys($modalidades)))
            ->map(function (string $modalidad) use ($tesis, $estados, $modalidades) {
                $fila = ['modalidad' => $modalidad, 'etiqueta' => $modalidades[$modalidad] ?? ucfirst(str_replace('_', ' ', $modalidad))];
                foreach (array_keys($estados) as $estado) {
                    $fila[$estado] = (int) $tesis->where('modalidad', $modalidad)->where('estado', $estado)->sum('cantidad');
                }
                $fila['total'] = (int) $tesis->where('modalidad', $modalidad)->sum('cantidad');

                return $fila;
            })
            ->values();

        $hoy = now()->toDateString();

        $practicas = Internship::query()
            ->join('companies as c', 'c.id', '=', 'internships.company_id')
            ->whereIn('internships.student_id', $group->ids())
            ->selectRaw("COALESCE(NULLIF(TRIM(c.sector), ''), 'Sin sector') AS sector, COUNT(*) AS cantidad, "
                .'COUNT(*) FILTER (WHERE internships.fecha_inicio <= ? AND (internships.fecha_fin IS NULL OR internships.fecha_fin >= ?)) AS activas',
                [$hoy, $hoy])
            ->groupByRaw("COALESCE(NULLIF(TRIM(c.sector), ''), 'Sin sector')")
            ->orderByDesc('cantidad')
            ->toBase()
            ->get()
            ->map(fn ($fila) => ['sector' => $fila->sector, 'cantidad' => (int) $fila->cantidad, 'activas' => (int) $fila->activas]);

        return $this->respond(
            ['trabajos_grado' => $trabajosGrado, 'practicas' => $practicas],
            $group,
            ['estados_grado' => $estados],
        );
    }
}
