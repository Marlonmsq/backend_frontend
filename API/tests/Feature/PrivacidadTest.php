<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

/** Ningún endpoint del dashboard público puede devolver datos que identifiquen a un estudiante. */
class PrivacidadTest extends TestCase
{
    use DatabaseTransactions;

    public function test_no_endpoint_exposes_documents_codes_or_contact_data(): void
    {
        $term = $this->term('2025-2');
        $tipo = $this->experienceType('Semillero', 'Investigación');
        $tutor = $this->user();
        $tipoSolicitud = $this->requestType('Cancelación de asignatura');
        foreach ($this->students(6, '2024-1') as $id) {
            $this->record($id, $term, 3.8);
            $this->alert($id, 'papa_bajo');
            $this->experience($id, $tipo);
            $this->thesis($id, $term, 'pasantia', 'en_desarrollo');
            $this->internship($id, 'Tecnología', '2025-08-01', apreciacionJefe: 'Apreciación confidencial', apreciacionAsesor: 'Apreciación confidencial');
            $this->tutorAssignment($id, $tutor, $term);
            $this->tutorship($id, $tutor, '2025-09-01');
            $this->tutorRequest($id, $tutor, 'aceptada');
            $this->committeeRequest($id, $tipoSolicitud, $term, 'radicada');
            $this->saberPro($id, '2025-11-01', 180);
        }

        $endpoints = [
            'filtros', 'resumen', 'estudiantes/por-estado', 'estudiantes/por-cohorte', 'rendimiento/por-cohorte',
            'rendimiento/distribucion-papa', 'alertas/por-tipo', 'trayectoria/experiencias', 'trayectoria/grado-y-practicas',
            'practicas/resumen', 'practicas/por-categoria', 'practicas/por-periodo',
            'acompanamiento/resumen', 'acompanamiento/tutorias-por-periodo', 'acompanamiento/solicitudes',
            'rendimiento/saber-pro',
        ];

        foreach ($endpoints as $endpoint) {
            $body = $this->getJson("/api/v1/{$endpoint}")->assertOk()->getContent();

            foreach (['DOC-PRUEBA', '3000000000', 'confidencial', '900000000-', '@prueba.test', '"tutor_id"', '"documento"', '"codigo"', '"student_id"'] as $prohibido) {
                $this->assertStringNotContainsString($prohibido, $body, "{$endpoint} expone «{$prohibido}».");
            }
        }
    }
}
