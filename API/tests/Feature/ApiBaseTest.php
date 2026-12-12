<?php

namespace Tests\Feature;

use App\Models\Student;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use LogicException;
use Tests\TestCase;

class ApiBaseTest extends TestCase
{
    use DatabaseTransactions;

    public function test_filtros_lists_cohorts_states_and_terms_with_records(): void
    {
        $conRegistros = $this->term('2025-1');
        $this->term('2025-2'); // sin registros: no debe aparecer
        $id = $this->student('2024-1');
        $this->student('2025-2');
        $this->record($id, $conRegistros, 4.0);

        $this->getJson('/api/v1/filtros')
            ->assertOk()
            ->assertJsonPath('data.cohortes', ['2025-2', '2024-1'])
            ->assertJsonPath('data.periodos', ['2025-1'])
            ->assertJsonPath('data.estados.1', ['valor' => 'en_riesgo', 'etiqueta' => 'En riesgo']);
    }

    public function test_invalid_filters_return_422_with_spanish_messages(): void
    {
        $this->student('2024-1');

        $this->getJson('/api/v1/resumen?cohorte=2024&estado=borrado')
            ->assertStatus(422)
            ->assertJsonPath('error.codigo', 'parametros_invalidos')
            ->assertJsonPath('error.detalles.cohorte.0', 'El filtro cohorte debe tener el formato AAAA-1 o AAAA-2 (por ejemplo, 2024-2).')
            ->assertJsonPath('error.detalles.estado.0', 'El estado debe ser uno de: activo, en_riesgo, intercambio o egresado.');
    }

    public function test_unknown_cohort_is_rejected(): void
    {
        $this->student('2024-1');

        $this->getJson('/api/v1/resumen?cohorte=2030-1')
            ->assertStatus(422)
            ->assertJsonPath('error.detalles.cohorte.0', 'No hay estudiantes en la cohorte indicada.');
    }

    public function test_array_parameters_are_rejected_instead_of_crashing(): void
    {
        $this->getJson('/api/v1/resumen?estado[]=activo')
            ->assertStatus(422)
            ->assertJsonPath('error.detalles.estado.0', 'El filtro estado debe ser un único valor de texto.');
    }

    public function test_unknown_route_returns_json_404(): void
    {
        $this->getJson('/api/v1/no-existe')
            ->assertNotFound()
            ->assertExactJson(['error' => ['codigo' => 'no_encontrado', 'mensaje' => 'El recurso solicitado no existe.']]);
    }

    public function test_write_methods_are_not_allowed(): void
    {
        $this->postJson('/api/v1/resumen')
            ->assertStatus(405)
            ->assertJsonPath('error.codigo', 'metodo_no_permitido');
    }

    public function test_cors_allows_the_configured_frontend_origin(): void
    {
        config(['cors.allowed_origins' => ['http://localhost:5173']]);

        $this->getJson('/api/v1/filtros', ['Origin' => 'http://localhost:5173'])
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }

    public function test_models_are_read_only(): void
    {
        $this->student();

        $this->expectException(LogicException::class);
        Student::query()->first()->save();
    }

    public function test_student_serialization_hides_personal_data(): void
    {
        $this->student();

        $json = Student::query()->first()->toArray();

        foreach (['documento', 'codigo', 'telefono', 'direccion', 'ciudad', 'user_id'] as $campo) {
            $this->assertArrayNotHasKey($campo, $json);
        }
    }
}
