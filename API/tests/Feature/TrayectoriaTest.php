<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class TrayectoriaTest extends TestCase
{
    use DatabaseTransactions;

    public function test_experiences_are_grouped_by_category_excluding_rejected(): void
    {
        $semillero = $this->experienceType('Semillero', 'Investigación');
        $proyecto = $this->experienceType('Proyecto', 'Investigación');
        $this->experienceType('Deporte', 'Deporte y cultura');
        [$a, $b] = $this->students(2);

        $this->experience($a, $semillero);
        $this->experience($a, $proyecto, validada: false);
        $this->experience($b, $semillero);
        $this->experience($b, $proyecto, validada: false, motivoRechazo: 'No cumple');

        $this->getJson('/api/v1/trayectoria/experiencias')
            ->assertOk()
            ->assertJsonPath('data.0', ['categoria' => 'Deporte y cultura', 'validadas' => 0, 'pendientes' => 0, 'estudiantes' => 0])
            ->assertJsonPath('data.1', ['categoria' => 'Investigación', 'validadas' => 2, 'pendientes' => 1, 'estudiantes' => 2]);
    }

    public function test_grado_y_practicas_aggregates_without_personal_data(): void
    {
        $term = $this->term('2025-2');
        [$a, $b, $c] = $this->students(3);
        $this->thesis($a, $term, 'pasantia', 'en_desarrollo');
        $this->thesis($b, $term, 'pasantia', 'finalizado');
        $this->thesis($c, $term, 'trabajo_investigativo', 'cancelado');
        $this->internship($a, 'Tecnología', now()->subMonth()->toDateString());
        $this->internship($b, 'Tecnología', '2024-01-01', '2024-06-30');
        $this->internship($c, null, now()->subWeek()->toDateString());

        $response = $this->getJson('/api/v1/trayectoria/grado-y-practicas')
            ->assertOk()
            ->assertJsonPath('data.trabajos_grado.0.modalidad', 'trabajo_investigativo')
            ->assertJsonPath('data.trabajos_grado.0.cancelado', 1)
            ->assertJsonPath('data.trabajos_grado.2', [
                'modalidad' => 'pasantia', 'etiqueta' => 'Pasantía',
                'en_desarrollo' => 1, 'en_evaluacion' => 0, 'finalizado' => 1, 'cancelado' => 0, 'total' => 2,
            ])
            ->assertJsonPath('data.practicas', [
                ['sector' => 'Tecnología', 'cantidad' => 2, 'activas' => 1],
                ['sector' => 'Sin sector', 'cantidad' => 1, 'activas' => 1],
            ]);

        $this->assertStringNotContainsString('confidencial', $response->getContent());
    }
}
