<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AdminAuthController;
use App\Http\Controllers\API\QuestionController;
use App\Http\Controllers\API\ProctorController;

Route::prefix('admin')->group(function () {
    Route::post('login', [AdminAuthController::class, 'login']);

    // Public routes for examinee application
    Route::prefix('proctors')->group(function () {
        Route::get('/public-schedules', [ProctorController::class, 'publicSchedules']);
        Route::post('/apply-examinee', [ProctorController::class, 'applyExaminee']);
        Route::get('/exam/{token}', [ProctorController::class, 'verifyExamLink']);
    });

    Route::middleware('auth:api')->group(function () {
        Route::post('logout', [AdminAuthController::class, 'logout']);

        // QUESTION MANAGEMENT
        Route::get('questions', [QuestionController::class, 'index']);
        Route::get('questions/archived', [QuestionController::class, 'archived']);
        Route::post('questions', [QuestionController::class, 'store']);
        Route::put('questions/{id}', [QuestionController::class, 'update']);
        Route::post('questions/archive', [QuestionController::class, 'archive']);
        Route::post('questions/restore', [QuestionController::class, 'restore']);
        Route::post('questions/parse-upload', [QuestionController::class, 'parseUpload']);

        // PROCTOR MANAGEMENT (admin-only)
        Route::prefix('proctors')->group(function () {
            Route::get('/', [ProctorController::class, 'index']);
            Route::get('/archived', [ProctorController::class, 'archived']);
            Route::post('/', [ProctorController::class, 'store']);
            Route::put('/{id}', [ProctorController::class, 'update']);
            Route::post('/archive', [ProctorController::class, 'archive']);
            Route::post('/restore', [ProctorController::class, 'restore']);
            Route::post('/{id}/assign-examinee', [ProctorController::class, 'assignExaminee']);
        });
    });
});
