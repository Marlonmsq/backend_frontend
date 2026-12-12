<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class PracticasTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-09-15 10:00:00');
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_resumen_counts_states_duration_and_evaluations(): void
    {
        [$a, $b, $c, $d, $e] = $this->students(5);
        $this->students(5); // Otros cinco sin práctica: el 50 % del grupo tiene práctica.

        $this->internship($a, 'Tecnología', '2026-07-01', '2026-12-31', apreciacionJefe: 'Excelente, muy confidencial');
        $this->internship($b, 'Tecnología', '2026-03-01', '2026-06-30', apreciacionJefe: 'Bien confidencial', apreciacionAsesor: 'Ok confidencial');
        $this->internship($c, 'Salud', '2026-01-15', '2026-07-15', apreciacionJefe: '   ');
        $this->internship($d, 'Salud', '2026-10-01');
        $this->internship($e, null, '2026-08-15');

        $response = $this->getJson('/api/v1/practicas/resumen')
            ->assertOk()
            ->assertJsonPath('data.total', 5)
            ->assertJsonPath('data.estudiantes_con_practica', ['cantidad' => 5, 'porcentaje' => 50])
            ->assertJsonPath('data.por_estado', [
                ['estado' => 'en_curso', 'etiqueta' => 'En curso', 'cantidad' => 2],
                ['estado' => 'por_iniciar', 'etiqueta' => 'Por iniciar', 'cantidad' => 1],
                ['estado' => 'finalizada', 'etiqueta' => 'Finalizada', 'cantidad' => 2],
            ])
            ->assertJsonPath('data.con_evaluacion_jefe', ['cantidad' => 2, 'porcentaje' => 40])
            ->assertJsonPath('data.con_evaluacion_asesor', ['cantidad' => 1, 'porcentaje' => 20])
            ->assertJsonPath('meta.duracion_suprimida', false);

        // (76 + 121 + 181 + 31 días) / 4 prácticas iniciadas / 30,44 ≈ 3,4 meses.
        $this->assertEqualsWithDelta(3.4, $response->json('data.duracion_promedio_meses'), 0.05);
        $this->assertStringNotContainsString('confidencial', $response->getContent());
    }

    public function test_duration_is_suppressed_for_few_internships(): void
    {
        [$a, $b] = $this->students(6);
        $this->internship($a, 'Tecnología', '2026-01-01', '2026-06-30');
        $this->internship($b, 'Tecnología', '2026-02-01', '2026-06-30');

        $this->getJson('/api/v1/practicas/resumen')
            ->assertOk()
            ->assertJsonPath('data.total', 2)
            ->assertJsonPath('data.duracion_promedio_meses', null)
            ->assertJsonPath('meta.duracion_suprimida', true);
    }

    public function test_internships_by_sector_and_size(): void
    {
        [$a, $b, $c] = $this->students(3);
        $this->internship($a, 'Tecnología', '2026-07-01', tamano: 'Grande');
        $this->internship($b, 'Tecnología', '2025-01-01', '2025-06-30', tamano: 'Pequeña');
        $this->internship($c, '', '2026-08-01', tamano: 'Grande');

        $response = $this->getJson('/api/v1/practicas/por-categoria')
            ->assertOk()
            ->assertJsonPath('data.sector', [
                ['categoria' => 'Tecnología', 'cantidad' => 2, 'en_curso' => 1],
                ['categoria' => 'Sin sector', 'cantidad' => 1, 'en_curso' => 1],
            ])
            ->assertJsonPath('data.tamano', [
                ['categoria' => 'Grande', 'cantidad' => 2, 'en_curso' => 2],
                ['categoria' => 'Pequeña', 'cantidad' => 1, 'en_curso' => 0],
            ]);

        $this->assertStringNotContainsString('confidencial', $response->getContent());
        $this->assertStringNotContainsString('900000000-', $response->getContent());
    }

    public function test_internships_by_period_without_gaps(): void
    {
        [$a, $b] = $this->students(2, '2023-1');
        [$otro] = $this->students(1, '2022-1');
        $this->internship($a, 'Tecnología', '2025-03-01', '2025-08-31');
        $this->internship($b, 'Salud', '2026-08-01');
        $this->internship($otro, 'Salud', '2020-01-01', '2020-06-30'); // Fuera del filtro de cohorte.

        $this->getJson('/api/v1/practicas/por-periodo?cohorte=2023-1')
            ->assertOk()
            ->assertJsonPath('data', [
                ['periodo' => '2025-1', 'iniciadas' => 1, 'en_curso' => 1],
                ['periodo' => '2025-2', 'iniciadas' => 0, 'en_curso' => 1],
                ['periodo' => '2026-1', 'iniciadas' => 0, 'en_curso' => 0],
                ['periodo' => '2026-2', 'iniciadas' => 1, 'en_curso' => 1],
            ]);
    }

    public function test_empty_group_returns_empty_periods(): void
    {
        $this->students(2);

        $this->getJson('/api/v1/practicas/por-periodo')->assertOk()->assertJsonPath('data', []);
        $this->getJson('/api/v1/practicas/resumen')->assertOk()
            ->assertJsonPath('data.total', 0)
            ->assertJsonPath('data.duracion_promedio_meses', null);
    }
}
