<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class RendimientoTest extends TestCase
{
    use DatabaseTransactions;

    public function test_por_cohorte_averages_the_latest_record_of_each_student(): void
    {
        $viejo = $this->term('2024-2');
        $actual = $this->term('2025-1');

        foreach ($this->students(5, '2023-1') as $i => $id) {
            $this->record($id, $viejo, 2.0, 10);
            $this->record($id, $actual, 3.0 + $i * 0.25, 70); // 3,00 3,25 3,50 3,75 4,00 → 3,50
        }

        $this->getJson('/api/v1/rendimiento/por-cohorte')
            ->assertOk()
            ->assertJsonPath('data.0', [
                'cohorte' => '2023-1', 'estudiantes' => 5, 'papa_promedio' => 3.5, 'avance_promedio' => 70, 'suprimido' => false,
            ]);
    }

    public function test_por_cohorte_hides_averages_of_tiny_cohorts(): void
    {
        $term = $this->term('2025-1');
        [$id] = $this->students(1, '2019-2');
        $this->record($id, $term, 3.13, 99);

        $this->getJson('/api/v1/rendimiento/por-cohorte')
            ->assertOk()
            ->assertJsonPath('data.0', [
                'cohorte' => '2019-2', 'estudiantes' => 1, 'papa_promedio' => null, 'avance_promedio' => null, 'suprimido' => true,
            ]);
    }

    public function test_distribucion_papa_counts_students_per_range(): void
    {
        $term = $this->term('2025-1');
        foreach ([2.9, 3.0, 3.49, 3.5, 4.2, 4.5, 5.0] as $papa) {
            $this->record($this->student(), $term, $papa);
        }

        $this->getJson('/api/v1/rendimiento/distribucion-papa')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.*.cantidad', [1, 2, 1, 1, 2])
            ->assertJsonPath('data.0.bajo_umbral', true)
            ->assertJsonPath('data.1.bajo_umbral', false)
            ->assertJsonPath('meta.papa_alerta', 3);
    }
}
