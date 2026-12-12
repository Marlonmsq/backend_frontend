<?php

use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        //
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Todas las respuestas de error de la API comparten la forma {"error": {"codigo", "mensaje", "detalles"?}}.
        $error = fn (string $codigo, string $mensaje, int $status, array $extra = []) => response()->json(
            ['error' => ['codigo' => $codigo, 'mensaje' => $mensaje] + $extra],
            $status,
        );

        $exceptions->render(function (ValidationException $e, Request $request) use ($error) {
            if ($request->is('api/*')) {
                return $error('parametros_invalidos', 'Los filtros enviados no son válidos.', 422, ['detalles' => $e->errors()]);
            }
        });

        $exceptions->render(function (NotFoundHttpException $e, Request $request) use ($error) {
            if ($request->is('api/*')) {
                return $error('no_encontrado', 'El recurso solicitado no existe.', 404);
            }
        });

        $exceptions->render(function (MethodNotAllowedHttpException $e, Request $request) use ($error) {
            if ($request->is('api/*')) {
                return $error('metodo_no_permitido', 'La API del dashboard es de solo lectura: use GET.', 405);
            }
        });

        $exceptions->render(function (ThrottleRequestsException $e, Request $request) use ($error) {
            if ($request->is('api/*')) {
                return $error('demasiadas_solicitudes', 'Demasiadas solicitudes. Intente de nuevo en un momento.', 429)
                    ->withHeaders($e->getHeaders());
            }
        });

        // Un fallo de la base de datos no debe filtrar el SQL ni las credenciales al cliente: se registra y se responde 503.
        $exceptions->render(function (QueryException $e, Request $request) use ($error) {
            if ($request->is('api/*')) {
                report($e);

                return $error('base_de_datos_no_disponible', 'No fue posible consultar la información. Intente más tarde.', 503);
            }
        });
    })->create();
