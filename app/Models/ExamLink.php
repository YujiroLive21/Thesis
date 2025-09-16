<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamLink extends Model
{
    protected $fillable = [
        'examinee_id',
        'token',
        'exam_date',
        'exam_time',
        'expires_at',
    ];

    protected $casts = [
        'exam_date' => 'date:Y-m-d',
        'expires_at' => 'datetime',
    ];

    public function examinee()
    {
        return $this->belongsTo(Examinee::class);
    }
}
