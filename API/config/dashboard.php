<?php

/*
 * Parámetros del dashboard de Coordinación. Los catálogos replican los valores que guarda el monolito
 * «Trayectoria Estudiantil» (App\Support\Labels, App\Models\Thesis, config/program.php) para que la API
 * entregue etiquetas legibles sin depender del código del monolito.
 */
return [

    // Si el grupo filtrado tiene menos estudiantes que este número, los endpoints sensibles (alertas tempranas)
    // no entregan cifras: con grupos tan pequeños un conteo podría identificar a una persona.
    'min_grupo' => (int) env('DASHBOARD_MIN_GRUPO', 5),

    // PAPA por debajo del cual el monolito genera la alerta «papa_bajo» (config/program.php → papa_alert).
    'papa_alerta' => 3.0,

    // Rangos del histograma de PAPA: [desde (incluido), hasta (excluido), etiqueta].
    'rangos_papa' => [
        [0.0, 3.0, 'Menos de 3,0'],
        [3.0, 3.5, '3,0 a 3,4'],
        [3.5, 4.0, '3,5 a 3,9'],
        [4.0, 4.5, '4,0 a 4,4'],
        [4.5, 5.01, '4,5 a 5,0'],
    ],

    // Rangos del histograma del puntaje global de Saber Pro (escala 0 a 300): [desde (incluido), hasta (excluido), etiqueta].
    'rangos_saber_pro' => [
        [0, 150, 'Menos de 150'],
        [150, 170, '150 a 169'],
        [170, 190, '170 a 189'],
        [190, 210, '190 a 209'],
        [210, 301, '210 o más'],
    ],

    'estados_estudiante' => [
        'activo' => 'Activo',
        'en_riesgo' => 'En riesgo',
        'intercambio' => 'Intercambio',
        'egresado' => 'Egresado',
    ],

    'tipos_alerta' => [
        'papa_bajo' => 'PAPA bajo',
        'caida_papa' => 'Caída del PAPA',
        'matricula_sin_avance' => 'Matrícula sin avance',
        'solicitudes_recurrentes' => 'Solicitudes recurrentes',
        'sin_tutoria' => 'Sin tutoría reciente',
    ],

    'modalidades_grado' => [
        'trabajo_investigativo' => 'Trabajo investigativo',
        'proyecto_investigacion' => 'Proyecto de investigación',
        'pasantia' => 'Pasantía',
        'asignaturas_posgrado' => 'Asignaturas de posgrado',
    ],

    'estados_grado' => [
        'en_desarrollo' => 'En desarrollo',
        'en_evaluacion' => 'En evaluación',
        'finalizado' => 'Finalizado',
        'cancelado' => 'Cancelado',
    ],

    // Estado de una práctica respecto a la fecha de hoy (no es una columna: se deduce de fecha_inicio y fecha_fin).
    'estados_practica' => [
        'en_curso' => 'En curso',
        'por_iniciar' => 'Por iniciar',
        'finalizada' => 'Finalizada',
    ],

    // Solicitudes de tutor (App\Models\TutorRequest y Labels::tutorRequestStatus del monolito).
    'estados_solicitud_tutor' => [
        'pendiente' => 'Pendiente',
        'aceptada' => 'Aceptada',
        'rechazada' => 'Rechazada',
        'cancelada' => 'Retirada',
        'revocada' => 'Revocada',
    ],

    // Solicitudes al comité (Labels::requestStatus): estado mientras se tramita y, después, la decisión tomada.
    'estados_solicitud' => [
        'radicada' => 'Radicada',
        'en_revision' => 'En revisión',
        'aprobada' => 'Aprobada',
        'rechazada' => 'Rechazada',
        'aplazada' => 'Aplazada',
        'con_decision' => 'Con decisión',
    ],

];
