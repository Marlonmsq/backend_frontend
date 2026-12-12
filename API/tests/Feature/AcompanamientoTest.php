<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class AcompanamientoTest extends TestCase
{
    use DatabaseTransactions;

    public function test_resumen_counts_tutors_and_requests(): void
    {
        $term = $this->term('2026-2');
        $tutor = $this->user();
        [$a, $b, $c] = $this->students(10);

        $this->tutorAssignment($a, $tutor, $term);
        $this->tutorAssignment($b, $tutor, $term);
        $this->tutorship($a, $tutor, '2026-08-10');
        $this->tutorship($a, $tutor, '2026-09-10');
        $this->tutorship($c, $tutor, '2026-09-11', borrada: true);
        $this->tutorRequest($a, $tutor, 'aceptada');
        $this->tutorRequest($b, $tutor, 'aceptada');
        $this->tutorRequest($c, $tutor, 'pendiente');

        $response = $this->getJson('/api/v1/acompanamiento/resumen')
            ->assertOk()
            ->assertJsonPath('meta.suprimido', false)
            ->assertJsonPath('data.estudiantes_con_tutor', ['cantidad' => 2, 'porcentaje' => 20])
            ->assertJsonPath('data.estudiantes_con_tutoria', ['cantidad' => 1, 'porcentaje' => 10])
            ->assertJsonPath('data.tutorias_total', 2)
            ->assertJsonPath('data.solicitudes_tutor.0', ['estado' => 'pendiente', 'etiqueta' => 'Pendiente', 'cantidad' => 1])
            ->assertJsonPath('data.solicitudes_tutor.1', ['estado' => 'aceptada', 'etiqueta' => 'Aceptada', 'cantidad' => 2])
            ->assertJsonCount(5, 'data.solicitudes_tutor');

        $this->assertStringNotContainsString('confidencial', $response->getContent());
    }

    public function test_tutorships_by_period_fill_gaps(): void
    {
        $tutor = $this->user();
        [$a, $b] = $this->students(6);
        $this->tutorship($a, $tutor, '2025-03-01');
        $this->tutorship($a, $tutor, '2025-05-01');
        $this->tutorship($b, $tutor, '2026-07-01');
        $this->tutorship($b, $tutor, '2026-12-01');
        $this->tutorship($b, $tutor, '2026-12-02', borrada: true);

        $this->getJson('/api/v1/acompanamiento/tutorias-por-periodo')
            ->assertOk()
            ->assertJsonPath('data', [
                ['periodo' => '2025-1', 'tutorias' => 2, 'estudiantes' => 1],
                ['periodo' => '2025-2', 'tutorias' => 0, 'estudiantes' => 0],
                ['periodo' => '2026-1', 'tutorias' => 0, 'estudiantes' => 0],
                ['periodo' => '2026-2', 'tutorias' => 2, 'estudiantes' => 1],
            ]);
    }

    public function test_committee_requests_by_type_and_state(): void
    {
        $term = $this->term('2026-2');
        $cancelacion = $this->requestType('Cancelación de prueba');
        $this->requestType('Reingreso de prueba');
        [$a, $b, $c, $d, $e] = $this->students(5);

        $this->committeeRequest($a, $cancelacion, $term, 'radicada');
        $this->committeeRequest($b, $cancelacion, $term, 'en_revision');
        $this->committeeRequest($c, $cancelacion, $term, 'con_decision', 'aprobada');
        $this->committeeRequest($d, $cancelacion, $term, 'con_decision', 'otra');
        $this->committeeRequest($e, $cancelacion, $term, 'radicada', borrada: true);

        $response = $this->getJson('/api/v1/acompanamiento/solicitudes')->assertOk();
        $fila = collect($response->json('data'))->firstWhere('tipo', 'Cancelación de prueba');

        $this->assertSame([
            'tipo' => 'Cancelación de prueba', 'radicada' => 1, 'en_revision' => 1, 'aprobada' => 1, 'rechazada' => 0,
            'aplazada' => 0, 'con_decision' => 1, 'total' => 4,
        ], $fila);
        $this->assertSame(0, collect($response->json('data'))->firstWhere('tipo', 'Reingreso de prueba')['total']);
        $this->assertSame('Aprobada', $response->json('meta.estados_solicitud.aprobada'));
        $this->assertStringNotContainsString('confidencial', $response->getContent());
    }

    public function test_small_groups_are_suppressed(): void
    {
        $tutor = $this->user();
        [$a] = $this->students(3);
        $this->tutorship($a, $tutor, '2026-08-10');

        foreach (['resumen', 'tutorias-por-periodo', 'solicitudes'] as $endpoint) {
            $this->getJson("/api/v1/acompanamiento/{$endpoint}")
                ->assertOk()
                ->assertJsonPath('data', [])
                ->assertJsonPath('meta.suprimido', true);
        }
    }
}
