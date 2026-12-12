<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class ResumenTest extends TestCase
{
    use DatabaseTransactions;

    public function test_resumen_aggregates_the_whole_population(): void
    {
        $viejo = $this->term('2025-1');
        $actual = $this->term('2025-2');

        $activos = $this->students(4, '2024-1', 'activo');
        $riesgo = $this->students(2, '2024-2', 'en_riesgo');

        foreach ($activos as $id) {
            $this->record($id, $viejo, 2.0, 10);   // registro antiguo: no debe contar
            $this->record($id, $actual, 4.0, 60);
        }
        foreach ($riesgo as $id) {
            $this->record($id, $actual, 2.5, 30);
        }

        $this->alert($riesgo[0], 'papa_bajo');
        $this->alert($riesgo[1], 'papa_bajo', atendida: true);
        $tipo = $this->experienceType('Semillero', 'Investigación');
        $this->experience($activos[0], $tipo);
        $this->experience($activos[0], $tipo);               // mismo estudiante: cuenta una vez
        $this->experience($activos[1], $tipo, validada: false); // pendiente: no cuenta
        $this->thesis($activos[0], $actual, 'pasantia', 'en_desarrollo');
        $this->thesis($activos[1], $actual, 'pasantia', 'finalizado');
        $this->internship($activos[2], 'Tecnología', now()->subMonth()->toDateString());
        $this->internship($activos[3], 'Salud', now()->subYear()->toDateString(), now()->subMonth()->toDateString());

        $this->getJson('/api/v1/resumen')
            ->assertOk()
            ->assertJsonPath('data.total_estudiantes', 6)
            ->assertJsonPath('data.en_riesgo', ['cantidad' => 2, 'porcentaje' => 33.3])
            ->assertJsonPath('data.papa_promedio', 3.5)          // (4·4,0 + 2·2,5) / 6
            ->assertJsonPath('data.avance_promedio', 50)         // (4·60 + 2·30) / 6
            ->assertJsonPath('data.papa_bajo_umbral.cantidad', 2)
            ->assertJsonPath('data.alertas_abiertas', 1)
            ->assertJsonPath('data.con_experiencias_validadas', ['cantidad' => 1, 'porcentaje' => 16.7])
            ->assertJsonPath('data.trabajos_grado_en_curso', 1)
            ->assertJsonPath('data.practicas_activas', 1)
            ->assertJsonPath('meta.total_estudiantes', 6)
            ->assertJsonPath('meta.suprimido', false);
    }

    public function test_resumen_applies_cohort_and_state_filters(): void
    {
        $this->students(5, '2024-1', 'activo');
        $this->students(3, '2024-1', 'en_riesgo');
        $this->students(7, '2023-2', 'activo');

        $this->getJson('/api/v1/resumen?cohorte=2024-1&estado=activo')
            ->assertOk()
            ->assertJsonPath('data.total_estudiantes', 5)
            ->assertJsonPath('meta.filtros', ['cohorte' => '2024-1', 'estado' => 'activo']);
    }

    public function test_small_groups_hide_averages_and_alerts(): void
    {
        $term = $this->term('2025-2');
        [$id] = $this->students(1, '2019-2');
        $this->record($id, $term, 3.1, 99);
        $this->alert($id, 'papa_bajo');
        $this->students(10, '2024-1');

        $this->getJson('/api/v1/resumen?cohorte=2019-2')
            ->assertOk()
            ->assertJsonPath('data.total_estudiantes', 1)
            ->assertJsonPath('data.papa_promedio', null)
            ->assertJsonPath('data.avance_promedio', null)
            ->assertJsonPath('data.alertas_abiertas', null)
            ->assertJsonPath('meta.suprimido', true);
    }

    public function test_empty_database_returns_zeros_not_errors(): void
    {
        $this->getJson('/api/v1/resumen')
            ->assertOk()
            ->assertJsonPath('data.total_estudiantes', 0)
            ->assertJsonPath('data.papa_promedio', null)
            ->assertJsonPath('data.en_riesgo.porcentaje', 0);
    }
}
