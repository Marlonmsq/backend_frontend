<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    private int $secuencia = 0;

    protected function setUpTraits()
    {
        // Las pruebas escriben filas de ejemplo (dentro de una transacción que se revierte). Nunca deben tocar la base real.
        if (! str_ends_with((string) config('database.connections.'.config('database.default').'.database'), '_test')) {
            throw new RuntimeException('Las pruebas solo se ejecutan contra una base cuyo nombre termine en _test.');
        }

        return parent::setUpTraits();
    }

    // ---- Datos de ejemplo. Se insertan con el constructor de consultas porque los modelos de la API son de solo lectura.

    protected function term(string $codigo): int
    {
        [$anio, $semestre] = explode('-', $codigo);
        $inicio = $semestre === '1' ? "{$anio}-02-01" : "{$anio}-08-01";

        return DB::table('academic_terms')->insertGetId([
            'codigo' => $codigo,
            'fecha_inicio' => $inicio,
            'fecha_fin' => date('Y-m-d', strtotime($inicio.' +4 months')),
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function student(string $cohorte = '2024-1', string $estado = 'activo'): int
    {
        $n = ++$this->secuencia;

        return DB::table('students')->insertGetId([
            'codigo' => "T{$n}",
            'documento' => "DOC-PRUEBA-{$n}",
            'cohorte' => $cohorte,
            'estado' => $estado,
            'telefono' => '3000000000',
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    /** Crea $cantidad estudiantes iguales y devuelve sus id. */
    protected function students(int $cantidad, string $cohorte = '2024-1', string $estado = 'activo'): array
    {
        return array_map(fn () => $this->student($cohorte, $estado), range(1, $cantidad));
    }

    protected function record(int $studentId, int $termId, float $papa, float $avance = 50): void
    {
        DB::table('academic_records')->insert([
            'student_id' => $studentId, 'term_id' => $termId, 'papa' => $papa, 'porcentaje_avance' => $avance,
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function alert(int $studentId, string $tipo, bool $atendida = false): void
    {
        DB::table('alerts')->insert([
            'student_id' => $studentId, 'tipo' => $tipo, 'detalle' => 'Detalle confidencial de prueba',
            'fecha_deteccion' => now()->toDateString(), 'atendida' => $atendida,
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function experienceType(string $nombre, string $categoria): int
    {
        return DB::table('experience_types')->insertGetId([
            'nombre' => $nombre, 'categoria' => $categoria, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function experience(int $studentId, int $typeId, bool $validada = true, ?string $motivoRechazo = null): void
    {
        DB::table('experiences')->insert([
            'student_id' => $studentId, 'experience_type_id' => $typeId, 'nombre' => 'Experiencia de prueba',
            'fecha_inicio' => '2025-02-01', 'validada' => $validada, 'motivo_rechazo' => $motivoRechazo,
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function thesis(int $studentId, int $termId, string $modalidad, string $estado): void
    {
        DB::table('theses')->insert([
            'student_id' => $studentId, 'term_id' => $termId, 'modalidad' => $modalidad, 'estado' => $estado,
            'titulo' => 'Título confidencial', 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function internship(
        int $studentId, ?string $sector, string $inicio, ?string $fin = null, ?string $tamano = null,
        ?string $apreciacionJefe = null, ?string $apreciacionAsesor = null,
    ): void {
        $companyId = DB::table('companies')->insertGetId([
            'nombre' => 'Empresa confidencial', 'nit' => '900000000-'.(++$this->secuencia), 'sector' => $sector, 'tamano' => $tamano,
            'ciudad' => 'Ciudad confidencial', 'created_at' => now(), 'updated_at' => now(),
        ]);

        DB::table('internships')->insert([
            'student_id' => $studentId, 'company_id' => $companyId, 'jefe_nombre' => 'Jefe confidencial',
            'actividades' => 'Actividades confidenciales', 'apreciacion_jefe' => $apreciacionJefe,
            'apreciacion_asesor' => $apreciacionAsesor,
            'fecha_inicio' => $inicio, 'fecha_fin' => $fin, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function user(string $role = 'docente'): int
    {
        $n = ++$this->secuencia;

        return DB::table('users')->insertGetId([
            'name' => "Tutor confidencial {$n}", 'email' => "tutor{$n}@prueba.test", 'password' => 'x', 'role' => $role,
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function tutorAssignment(int $studentId, int $tutorId, int $termId): void
    {
        DB::table('tutor_assignments')->insert([
            'student_id' => $studentId, 'tutor_id' => $tutorId, 'term_id' => $termId, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function tutorship(int $studentId, int $tutorId, string $fecha, bool $borrada = false): void
    {
        DB::table('tutorships')->insert([
            'student_id' => $studentId, 'tutor_id' => $tutorId, 'fecha' => $fecha, 'motivo' => 'Motivo confidencial',
            'observaciones' => 'Observación confidencial', 'compromisos' => 'Compromiso confidencial',
            'deleted_at' => $borrada ? now() : null, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function tutorRequest(int $studentId, int $tutorId, string $estado): void
    {
        DB::table('tutor_requests')->insert([
            'student_id' => $studentId, 'tutor_id' => $tutorId, 'estado' => $estado, 'mensaje' => 'Mensaje confidencial',
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function requestType(string $nombre): int
    {
        return DB::table('request_types')->insertGetId(['nombre' => $nombre, 'created_at' => now(), 'updated_at' => now()]);
    }

    protected function committeeRequest(
        int $studentId, int $typeId, int $termId, string $estado, ?string $decision = null, bool $borrada = false,
    ): void {
        DB::table('requests')->insert([
            'student_id' => $studentId, 'request_type_id' => $typeId, 'term_id' => $termId,
            'descripcion' => 'Descripción confidencial', 'estado' => $estado, 'decision' => $decision,
            'observaciones' => 'Observación confidencial', 'fecha_radicacion' => now(),
            'deleted_at' => $borrada ? now() : null, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    protected function saberPro(int $studentId, string $fecha, float $puntaje): void
    {
        DB::table('saber_pro_results')->insert([
            'student_id' => $studentId, 'fecha_presentacion' => $fecha, 'puntaje_global' => $puntaje,
            'resultados_json' => json_encode(['lectura_critica' => 'confidencial']), 'created_at' => now(), 'updated_at' => now(),
        ]);
    }
}
