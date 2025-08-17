<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    protected $fillable = [
        'subject',
        'type',
        'question_text',
        'choices',
        'correct_answer',
        'image',
        'is_archived',
    ];

    protected $casts = [
        'choices' => 'array',
        'is_archived' => 'boolean',
    ];
}
