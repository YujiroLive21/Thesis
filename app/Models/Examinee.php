<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Examinee extends Model
{
    protected $fillable = [
        'name',
        'email',
        'proctor_id',
        'courses',
        'exam_date',
        'exam_time',
    ];

    protected $casts = [
        'courses' => 'array',
        'exam_date' => 'date:Y-m-d',
    ];

    public function proctor()
    {
        return $this->belongsTo(Proctor::class);
    }
}
