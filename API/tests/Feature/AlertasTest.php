<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class AlertasTest extends TestCase
{
    use DatabaseTransactions;

    public function test_alerts_are_counted_by_type_and_status(): void
    {
        $ids = $this->students(6);
        $this->alert($ids[0], 'papa_bajo');
        $this->alert($ids[1], 'papa_bajo');
        $this->alert($ids[1], 'papa_bajo', atendida: true);
        $this->alert($ids[2], 'sin_tutoria', atendida: true);

        $response = $this->getJson('/api/v1/alertas/por-tipo')
            ->assertOk()
            ->assertJsonPath('meta.suprimido', false)
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0', ['tipo' => 'papa_bajo', 'etiqueta' => 'PAPA bajo', 'abiertas' => 2, 'atendidas' => 1, 'estudiantes' => 2])
            ->assertJsonPath('data.1.tipo', 'sin_tutoria');

        // El detalle de la alerta es confidencial.
        $this->assertStringNotContainsString('confidencial', $response->getContent());
    }

    public function test_unknown_alert_types_are_still_reported(): void
    {
        $ids = $this->students(5);
        $this->alert($ids[0], 'nueva_regla');

        $this->getJson('/api/v1/alertas/por-tipo')
            ->assertOk()
            ->assertJsonPath('data.0', ['tipo' => 'nueva_regla', 'etiqueta' => 'Nueva regla', 'abiertas' => 1, 'atendidas' => 0, 'estudiantes' => 1]);
    }

    public function test_alerts_are_suppressed_for_small_groups(): void
    {
        $ids = $this->students(2, '2020-1');
        $this->alert($ids[0], 'papa_bajo');

        $this->getJson('/api/v1/alertas/por-tipo?cohorte=2020-1')
            ->assertOk()
            ->assertJsonPath('data', [])
            ->assertJsonPath('meta.suprimido', true)
            ->assertJsonPath('meta.total_estudiantes', 2);
    }
}
