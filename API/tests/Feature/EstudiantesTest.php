<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class EstudiantesTest extends TestCase
{
    use DatabaseTransactions;

    public function test_por_estado_includes_every_state_even_when_empty(): void
    {
        $this->students(3, '2024-1', 'activo');
        $this->students(1, '2024-1', 'en_riesgo');

        $this->getJson('/api/v1/estudiantes/por-estado')
            ->assertOk()
            ->assertJsonCount(4, 'data')
            ->assertJsonPath('data.0', ['estado' => 'activo', 'etiqueta' => 'Activo', 'cantidad' => 3, 'porcentaje' => 75])
            ->assertJsonPath('data.1', ['estado' => 'en_riesgo', 'etiqueta' => 'En riesgo', 'cantidad' => 1, 'porcentaje' => 25])
            ->assertJsonPath('data.3.cantidad', 0);
    }

    public function test_por_cohorte_breaks_down_each_cohort_by_state_in_order(): void
    {
        $this->students(2, '2024-1', 'activo');
        $this->students(1, '2024-1', 'en_riesgo');
        $this->students(4, '2023-2', 'activo');

        $this->getJson('/api/v1/estudiantes/por-cohorte')
            ->assertOk()
            ->assertJsonPath('data.0', ['cohorte' => '2023-2', 'activo' => 4, 'en_riesgo' => 0, 'intercambio' => 0, 'egresado' => 0, 'total' => 4])
            ->assertJsonPath('data.1', ['cohorte' => '2024-1', 'activo' => 2, 'en_riesgo' => 1, 'intercambio' => 0, 'egresado' => 0, 'total' => 3])
            ->assertJsonPath('meta.estados.en_riesgo', 'En riesgo');
    }

    public function test_por_cohorte_respects_the_state_filter(): void
    {
        $this->students(2, '2024-1', 'activo');
        $this->students(1, '2024-1', 'en_riesgo');

        $this->getJson('/api/v1/estudiantes/por-cohorte?estado=en_riesgo')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.total', 1);
    }
}
