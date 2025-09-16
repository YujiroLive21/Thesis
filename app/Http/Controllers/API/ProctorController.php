<?php
// app/Http/Controllers/API/ProctorController.php (Updated with rollback on email failure and Gmail validation)

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Proctor;
use App\Models\Examinee;
use App\Models\ExamLink;
use App\Mail\ExamLinkMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;
use Illuminate\Support\Str;

class ProctorController extends Controller
{
    public function publicSchedules(Request $request)
    {
        try {
            $query = Proctor::where('is_archived', false);

            if ($request->time_slot && $request->time_slot !== 'All') {
                $query->where('time_slot', $request->time_slot);
            }

            $proctors = $query->get()->map(function ($proctor) {
                try {
                    $proctor->updateStatus();
                    $examineeCount = Examinee::where('proctor_id', $proctor->id)->count();
                    return [
                        'key' => $proctor->id,
                        'assignedDate' => $proctor->assigned_date->format('Y-m-d'),
                        'timeSlot' => $proctor->time_slot,
                        'maxExaminees' => $proctor->max_examinees,
                        'examineeCount' => $examineeCount,
                    ];
                } catch (\Exception $e) {
                    Log::error("Error processing proctor ID {$proctor->id}: {$e->getMessage()}");
                    throw $e;
                }
            })->values();

            return response()->json($proctors, 200);
        } catch (\Exception $e) {
            Log::error("Error fetching public proctor schedules: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function index(Request $request)
    {
        try {
            $query = Proctor::with('examinees')->where('is_archived', false);

            if ($request->search) {
                $query->where(function ($q) use ($request) {
                    $q->where('name', 'like', '%' . $request->search . '%')
                        ->orWhere('email', 'like', '%' . $request->search . '%');
                });
            }

            if ($request->time_slot && $request->time_slot !== 'All') {
                $query->where('time_slot', $request->time_slot);
            }

            if ($request->sort === 'name') {
                $query->orderBy('name');
            }

            $proctors = $query->get()->map(function ($proctor) {
                try {
                    $proctor->updateStatus();
                    return [
                        'key' => $proctor->id,
                        'name' => $proctor->name,
                        'email' => $proctor->email,
                        'assignedDate' => $proctor->assigned_date->format('Y-m-d'),
                        'timeSlot' => $proctor->time_slot,
                        'maxExaminees' => $proctor->max_examinees,
                        'examineeList' => $proctor->examinees->pluck('name')->toArray(),
                        'examineeCount' => $proctor->examinees->count(),
                        'status' => $proctor->status,
                        'selected' => false,
                    ];
                } catch (\Exception $e) {
                    Log::error("Error processing proctor ID {$proctor->id}: {$e->getMessage()}");
                    throw $e;
                }
            })->values();

            return response()->json($proctors, 200);
        } catch (\Exception $e) {
            Log::error("Error fetching proctors: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function archived(Request $request)
    {
        try {
            $query = Proctor::with('examinees')->where('is_archived', true);

            if ($request->search) {
                $query->where(function ($q) use ($request) {
                    $q->where('name', 'like', '%' . $request->search . '%')
                        ->orWhere('email', 'like', '%' . $request->search . '%');
                });
            }

            if ($request->time_slot && $request->time_slot !== 'All') {
                $query->where('time_slot', $request->time_slot);
            }

            $proctors = $query->get()->map(function ($proctor) {
                try {
                    $proctor->updateStatus();
                    return [
                        'key' => $proctor->id,
                        'name' => $proctor->name,
                        'email' => $proctor->email,
                        'assignedDate' => $proctor->assigned_date->format('Y-m-d'),
                        'timeSlot' => $proctor->time_slot,
                        'maxExaminees' => $proctor->max_examinees,
                        'examineeList' => $proctor->examinees->pluck('name')->toArray(),
                        'examineeCount' => $proctor->examinees->count(),
                        'status' => $proctor->status,
                        'selected' => false,
                    ];
                } catch (\Exception $e) {
                    Log::error("Error processing archived proctor ID {$proctor->id}: {$e->getMessage()}");
                    throw $e;
                }
            })->values();

            return response()->json($proctors, 200);
        } catch (\Exception $e) {
            Log::error("Error fetching archived proctors: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            $validator = Proctor::validate($request->all());

            if ($validator->fails()) {
                Log::warning("Proctor creation validation failed: " . json_encode($validator->errors()));
                return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
            }

            $proctor = Proctor::create([
                'name' => $request->name,
                'email' => $request->email,
                'assigned_date' => $request->assigned_date,
                'time_slot' => $request->time_slot,
                'max_examinees' => $request->max_examinees,
                'status' => $request->status,
            ]);

            Log::info("Proctor created: {$proctor->name}, ID: {$proctor->id}");

            return response()->json([
                'message' => 'Proctor assigned successfully',
                'proctor' => [
                    'key' => $proctor->id,
                    'name' => $proctor->name,
                    'email' => $proctor->email,
                    'assignedDate' => $proctor->assigned_date->format('Y-m-d'),
                    'timeSlot' => $proctor->time_slot,
                    'maxExaminees' => $proctor->max_examinees,
                    'examineeList' => [],
                    'examineeCount' => 0,
                    'status' => $proctor->status,
                    'selected' => false,
                ],
            ], 201);
        } catch (\Exception $e) {
            Log::error("Error creating proctor: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $proctor = Proctor::findOrFail($id);
            $validator = Proctor::validateUpdate($request->all(), $id);

            if ($validator->fails()) {
                Log::warning("Proctor update validation failed for ID {$id}: " . json_encode($validator->errors()));
                return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
            }

            if ($proctor->examinees()->count() > $request->max_examinees) {
                Log::warning("Proctor update failed for ID {$id}: Cannot reduce max_examinees below current examinee count");
                return response()->json(['message' => 'Cannot reduce max examinees below current examinee count'], 422);
            }

            $proctor->update([
                'name' => $request->name,
                'email' => $request->email,
                'assigned_date' => $request->assigned_date,
                'time_slot' => $request->time_slot,
                'max_examinees' => $request->max_examinees,
                'status' => $request->status,
            ]);

            $proctor->updateStatus();

            Log::info("Proctor updated: {$proctor->name}, ID: {$proctor->id}");

            return response()->json([
                'message' => 'Proctor updated successfully',
                'proctor' => [
                    'key' => $proctor->id,
                    'name' => $proctor->name,
                    'email' => $proctor->email,
                    'assignedDate' => $proctor->assigned_date->format('Y-m-d'),
                    'timeSlot' => $proctor->time_slot,
                    'maxExaminees' => $proctor->max_examinees,
                    'examineeList' => $proctor->examinees->pluck('name')->toArray(),
                    'examineeCount' => $proctor->examinees->count(),
                    'status' => $proctor->status,
                    'selected' => false,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error("Error updating proctor ID {$id}: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function archive(Request $request)
    {
        try {
            $ids = $request->input('ids', []);
            Proctor::whereIn('id', $ids)->update(['is_archived' => true]);
            Log::info("Proctors archived: " . json_encode($ids));
            return response()->json(['message' => 'Proctors archived successfully'], 200);
        } catch (\Exception $e) {
            Log::error("Error archiving proctors: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function restore(Request $request)
    {
        try {
            $ids = $request->input('ids', []);
            Proctor::whereIn('id', $ids)->update(['is_archived' => false]);
            Log::info("Proctors restored: " . json_encode($ids));
            return response()->json(['message' => 'Proctors restored successfully'], 200);
        } catch (\Exception $e) {
            Log::error("Error restoring proctors: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function assignExaminee(Request $request, $id)
    {
        try {
            $proctor = Proctor::findOrFail($id);
            $validator = Validator::make($request->all(), [
                'examinee_id' => 'required|exists:examinees,id',
            ]);

            if ($validator->fails()) {
                Log::warning("Examinee assignment validation failed for proctor ID {$id}: " . json_encode($validator->errors()));
                return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
            }

            if (!$proctor->canAddExaminee()) {
                Log::warning("Examinee assignment failed for proctor ID {$id}: Examinee limit reached");
                return response()->json(['message' => 'Examinee limit reached for this proctor'], 422);
            }

            $examinee = Examinee::findOrFail($request->examinee_id);
            if ($examinee->proctor_id) {
                Log::warning("Examinee assignment failed for proctor ID {$id}: Examinee already assigned");
                return response()->json(['message' => 'Examinee is already assigned to another proctor'], 422);
            }

            $examinee->update(['proctor_id' => $proctor->id]);

            Log::info("Examinee assigned to proctor ID {$id}: Examinee ID {$request->examinee_id}");

            return response()->json([
                'message' => 'Examinee assigned successfully',
                'proctor' => [
                    'key' => $proctor->id,
                    'name' => $proctor->name,
                    'email' => $proctor->email,
                    'assignedDate' => $proctor->assigned_date->format('Y-m-d'),
                    'timeSlot' => $proctor->time_slot,
                    'maxExaminees' => $proctor->max_examinees,
                    'examineeList' => $proctor->examinees->pluck('name')->toArray(),
                    'examineeCount' => $proctor->examinees->count(),
                    'status' => $proctor->status,
                    'selected' => false,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error("Error assigning examinee to proctor ID {$id}: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function applyExaminee(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:examinees,email|regex:/^[^\s@]+@gmail\.com$/',  // Updated: Enforce Gmail domain
                'courses' => 'required|array|min:1|max:3',
                'courses.*' => 'string|in:Accountancy,Arts and Sciences,Business Administration,Criminal Justice Education,Computer Studies,Engineering and Technology,Nursing,Teacher Education',
                'exam_date' => 'required|date',
                'exam_time' => 'required|in:9:00 AM - 12:00 PM,1:00 PM - 3:00 PM',
            ]);

            if ($validator->fails()) {
                Log::warning("Examinee application validation failed: " . json_encode($validator->errors()));
                return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
            }

            // Find an available proctor for the requested date and time
            $proctor = Proctor::where('assigned_date', $request->exam_date)
                ->where('time_slot', $request->exam_time)
                ->where('is_archived', false)
                ->whereRaw('max_examinees > (SELECT COUNT(*) FROM examinees WHERE proctor_id = proctors.id)')
                ->first();

            if (!$proctor) {
                Log::warning("No available proctor for date {$request->exam_date} and time {$request->exam_time}");
                return response()->json(['message' => 'No available proctors for the selected date and time'], 422);
            }

            // Create examinee
            $examinee = Examinee::create([
                'name' => $request->name,
                'email' => $request->email,
                'proctor_id' => $proctor->id,
                'courses' => json_encode($request->courses),
                'exam_date' => $request->exam_date,
                'exam_time' => $request->exam_time,
            ]);

            // Generate one-time link
            $token = Str::random(60);
            $examLink = ExamLink::create([
                'examinee_id' => $examinee->id,
                'token' => $token,
                'exam_date' => $request->exam_date,
                'exam_time' => $request->exam_time,
                'expires_at' => Carbon::now()->addHours(24),
            ]);

            $link = env('APP_URL') . "/exam/{$token}";  // Updated: Use APP_URL from .env for dynamic link

            // Send email with rollback on failure
            try {
                Mail::to($examinee->email)->send(new ExamLinkMail($examinee, $link));
                Log::info("Exam link email sent to {$examinee->email}");
            } catch (\Exception $e) {
                Log::error("Failed to send exam link email to {$examinee->email}: {$e->getMessage()}");
                // Rollback
                $examinee->delete();
                $examLink->delete();
                return response()->json(['message' => 'Failed to send exam link email. Please try again later.'], 500);
            }

            return response()->json([
                'message' => 'Application submitted successfully',
                'examinee' => [
                    'id' => $examinee->id,
                    'name' => $examinee->name,
                    'email' => $examinee->email,
                    'courses' => $request->courses,
                    'examDate' => $request->exam_date,
                    'examTime' => $request->exam_time,
                    'examLink' => $link,
                ],
            ], 201);
        } catch (\Exception $e) {
            Log::error("Error processing examinee application: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function verifyExamLink($token)
    {
        try {
            $examLink = ExamLink::where('token', $token)
                ->where('expires_at', '>', Carbon::now())
                ->firstOrFail();

            // Mark the link as used to prevent reuse
            $examLink->update(['expires_at' => Carbon::now()]);

            Log::info("Exam link verified for examinee ID {$examLink->examinee_id}: {$token}");

            // Redirect to the landing page
            return redirect()->to(env('APP_URL') . '/examinee/landing');  // Updated: Use APP_URL
        } catch (\Exception $e) {
            Log::error("Invalid or expired exam link token: {$token}");
            return response()->json(['message' => 'Invalid or expired exam link'], 404);
        }
    }
}
