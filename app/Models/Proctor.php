<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class Proctor extends Model
{
    protected $fillable = [
        'name',
        'email',
        'assigned_date',
        'time_slot',
        'max_examinees',
        'status',
        'is_archived',
    ];

    protected $casts = [
        'assigned_date' => 'date:Y-m-d',
        'is_archived' => 'boolean',
    ];

    public function examinees()
    {
        return $this->hasMany(Examinee::class);
    }

    public function updateStatus()
    {
        try {
            if (!$this->assigned_date || !$this->time_slot) {
                Log::warning("Invalid assigned_date or time_slot for proctor ID {$this->id}");
                return;
            }

            $endTime = $this->time_slot === '9:00 AM - 12:00 PM' ? '12:00' : '15:00';
            $sessionEnd = Carbon::parse("{$this->assigned_date} $endTime");
            if ($sessionEnd->isPast()) {
                $this->status = 'Completed';
                $this->save();
            }
        } catch (\Exception $e) {
            Log::error("Error updating status for proctor ID {$this->id}: {$e->getMessage()}");
        }
    }

    public function canAddExaminee()
    {
        return $this->examinees()->count() < $this->max_examinees;
    }

    public static function validate($data)
    {
        $validator = Validator::make($data, [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:proctors,email',
            'assigned_date' => 'required|date',
            'time_slot' => 'required|in:9:00 AM - 12:00 PM,1:00 PM - 3:00 PM',
            'max_examinees' => 'required|integer|min:1|max:50',
            'status' => 'required|in:Active,Unavailable',
        ]);

        if ($validator->fails()) {
            Log::warning("Proctor creation validation failed: " . json_encode($validator->errors()));
        }

        return $validator;
    }

    public static function validateUpdate($data, $id)
    {
        $validator = Validator::make($data, [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:proctors,email,' . $id,
            'assigned_date' => 'required|date',
            'time_slot' => 'required|in:9:00 AM - 12:00 PM,1:00 PM - 3:00 PM',
            'max_examinees' => 'required|integer|min:1|max:50',
            'status' => 'required|in:Active,Unavailable',
        ]);

        if ($validator->fails()) {
            Log::warning("Proctor update validation failed for ID {$id}: " . json_encode($validator->errors()));
        }

        return $validator;
    }
}
