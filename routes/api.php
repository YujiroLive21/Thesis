<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AdminAuthController;
use App\Http\Controllers\API\QuestionController;

Route::prefix('admin')->group(function () {
    Route::post('login', [AdminAuthController::class, 'login']);
    Route::middleware('auth:api')->group(function () {
        Route::post('logout', [AdminAuthController::class, 'logout']);


        //QUESTION MANAGEMENT
        Route::get('questions', [QuestionController::class, 'index']);
        Route::get('questions/archived', [QuestionController::class, 'archived']);
        Route::post('questions', [QuestionController::class, 'store']);
        Route::put('questions/{id}', [QuestionController::class, 'update']);
        Route::post('questions/archive', [QuestionController::class, 'archive']);
        Route::post('questions/restore', [QuestionController::class, 'restore']);
        Route::post('questions/parse-upload', [QuestionController::class, 'parseUpload']);
    });
});
