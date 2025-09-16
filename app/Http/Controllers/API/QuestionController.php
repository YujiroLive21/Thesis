<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Question;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

use PhpOffice\PhpWord\IOFactory as WordIOFactory;
use Smalot\PdfParser\Parser as PdfParser;

class QuestionController extends Controller
{
    public function index(Request $request)
    {
        $query = Question::where('is_archived', false);

        if ($request->subject && $request->subject !== 'All') {
            $query->where('subject', $request->subject);
        }

        if ($request->type && $request->type !== 'All') {
            $query->where('type', $request->type);
        }

        if ($request->search) {
            $query->where('question_text', 'like', '%' . $request->search . '%');
        }

        $questions = $query->get()->map(function ($question) {
            return [
                'key' => $question->id,
                'subject' => $question->subject,
                'type' => $question->type,
                'questionText' => $question->question_text,
                'choices' => $question->choices,
                'correctAnswer' => $question->correct_answer,
                'image' => $question->image ? Storage::url($question->image) : null,
                'selected' => false,
            ];
        });

        Log::debug("Fetched questions:", $questions->toArray());
        return response()->json($questions, 200);
    }

    public function archived(Request $request)
    {
        $query = Question::where('is_archived', true);

        if ($request->subject && $request->subject !== 'All') {
            $query->where('subject', $request->subject);
        }

        if ($request->type && $request->type !== 'All') {
            $query->where('type', $request->type);
        }

        if ($request->search) {
            $query->where('question_text', 'like', '%' . $request->search . '%');
        }

        $questions = $query->get()->map(function ($question) {
            return [
                'key' => $question->id,
                'subject' => $question->subject,
                'type' => $question->type,
                'questionText' => $question->question_text,
                'choices' => $question->choices,
                'correctAnswer' => $question->correct_answer,
                'image' => $question->image ? Storage::url($question->image) : null,
                'selected' => false,
            ];
        });

        Log::debug("Fetched archived questions:", $questions->toArray());
        return response()->json($questions, 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'subject' => 'required|in:Math,Science,English',
            'type' => 'required|in:Multiple Choice,Fill in the Blank,Problem Solving,Essay',
            'question_text' => 'required|string',
            'choices' => 'nullable|string',
            'correct_answer' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if ($validator->fails()) {
            Log::warning("Question creation validation failed: " . json_encode($validator->errors()));
            return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
        }

        $data = $request->only(['subject', 'type', 'question_text']);
        $choicesInput = $request->input('choices');
        $correct_answer = trim($request->input('correct_answer') ?? '');

        if ($choicesInput) {
            $decodedChoices = json_decode($choicesInput, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decodedChoices)) {
                $data['choices'] = array_filter(array_map('trim', $decodedChoices), fn($c) => !empty($c));
            } else {
                Log::warning("Invalid choices format: Expected JSON array");
                return response()->json(['message' => 'Choices must be a valid JSON array'], 422);
            }
        } else {
            $data['choices'] = null;
        }

        if ($request->filled('correct_answer')) {
            $data['correct_answer'] = $correct_answer;
        } else {
            $data['correct_answer'] = null;
        }

        if ($data['type'] === 'Multiple Choice') {
            if (!$data['choices'] || count($data['choices']) < 2) {
                return response()->json(['message' => 'Multiple Choice questions must have at least 2 non-empty choices'], 422);
            }
            if (empty($data['correct_answer']) || !in_array($data['correct_answer'], $data['choices'])) {
                return response()->json(['message' => 'Correct answer must be one of the choices for Multiple Choice'], 422);
            }
        } elseif (in_array($data['type'], ['Fill in the Blank', 'Problem Solving'])) {
            if ($request->filled('correct_answer') && empty($data['correct_answer'])) {
                return response()->json(['message' => 'Correct answer is required for ' . $data['type']], 422);
            }
            $data['choices'] = null;
        } elseif ($data['type'] === 'Essay') {
            $data['choices'] = null;
            $data['correct_answer'] = null;
        }

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('questions', 'public');
            $data['image'] = $path;
        }

        try {
            $question = Question::create($data);
            Log::info("Question created: ID {$question->id}", $data);

            return response()->json([
                'message' => 'Question created successfully',
                'question' => [
                    'key' => $question->id,
                    'subject' => $question->subject,
                    'type' => $question->type,
                    'questionText' => $question->question_text,
                    'choices' => $question->choices,
                    'correctAnswer' => $question->correct_answer,
                    'image' => $question->image ? Storage::url($question->image) : null,
                    'selected' => false,
                ],
            ], 201);
        } catch (\Exception $e) {
            Log::error("Error creating question: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $question = Question::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'subject' => 'sometimes|required|in:Math,Science,English',
            'type' => 'sometimes|required|in:Multiple Choice,Fill in the Blank,Problem Solving,Essay',
            'question_text' => 'sometimes|required|string',
            'choices' => 'nullable|string',
            'correct_answer' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'remove_image' => 'sometimes|in:true',
        ]);

        if ($validator->fails()) {
            Log::warning("Question update validation failed for ID {$id}: " . json_encode($validator->errors()));
            return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
        }

        $data = [];
        if ($request->has('subject')) $data['subject'] = $request->input('subject');
        if ($request->has('type')) $data['type'] = $request->input('type');
        if ($request->has('question_text')) $data['question_text'] = $request->input('question_text');

        $choicesInput = $request->input('choices');
        if ($request->has('choices')) {
            if ($choicesInput) {
                $decodedChoices = json_decode($choicesInput, true);
                if (json_last_error() !== JSON_ERROR_NONE || !is_array($decodedChoices)) {
                    Log::warning("Invalid choices format for ID {$id}: Expected JSON array");
                    return response()->json(['message' => 'Choices must be a valid JSON array'], 422);
                }
                $data['choices'] = array_filter(array_map('trim', $decodedChoices), fn($c) => !empty($c));
            } else {
                $data['choices'] = null;
            }
        }

        if ($request->has('correct_answer')) {
            $data['correct_answer'] = trim($request->input('correct_answer') ?? '');
        }

        $current_type = $data['type'] ?? $question->type;

        if ($current_type === 'Multiple Choice') {
            $choices_to_validate = $data['choices'] ?? $question->choices;
            $correct_to_validate = $data['correct_answer'] ?? $question->correct_answer;
            if ($request->has('choices') && (!$choices_to_validate || count($choices_to_validate) < 2)) {
                Log::warning("Validation failed for ID {$id}: Multiple Choice questions must have at least 2 non-empty choices");
                return response()->json(['message' => 'Multiple Choice questions must have at least 2 non-empty choices'], 422);
            }
            if ($request->has('correct_answer') && (empty($correct_to_validate) || !in_array($correct_to_validate, $choices_to_validate))) {
                Log::warning("Validation failed for ID {$id}: Correct answer must be one of the choices for Multiple Choice");
                return response()->json(['message' => 'Correct answer must be one of the choices for Multiple Choice'], 422);
            }
        } elseif (in_array($current_type, ['Fill in the Blank', 'Problem Solving'])) {
            if ($request->has('correct_answer') && empty($data['correct_answer'])) {
                Log::warning("Validation failed for ID {$id}: Correct answer is required for {$current_type}");
                return response()->json(['message' => 'Correct answer is required for ' . $current_type], 422);
            }
            if ($request->has('choices')) {
                $data['choices'] = null;
            }
        } elseif ($current_type === 'Essay') {
            if ($request->has('choices')) {
                $data['choices'] = null;
            }
            if ($request->has('correct_answer')) {
                $data['correct_answer'] = null;
            }
        }

        if ($request->hasFile('image')) {
            if ($request->input('remove_image') === 'true') {
                Log::warning("Conflict detected for ID {$id}: Cannot upload new image and remove image simultaneously");
                return response()->json(['message' => 'Cannot upload new image and remove existing image simultaneously'], 422);
            }
            if ($question->image) {
                Storage::disk('public')->delete($question->image);
            }
            $data['image'] = $request->file('image')->store('questions', 'public');
        } elseif ($request->input('remove_image') === 'true') {
            if ($question->image) {
                Storage::disk('public')->delete($question->image);
            }
            $data['image'] = null;
        }

        if (empty($data)) {
            Log::warning("No changes provided for question ID {$id}");
            return response()->json(['message' => 'No changes provided'], 200);
        }

        try {
            Log::debug("Updating question ID {$id} with data:", $data);
            $updated = $question->update($data);
            if (!$updated) {
                Log::warning("Update failed for question ID {$id}: No changes applied or error occurred");
                return response()->json(['message' => 'Update failed: No changes applied'], 500);
            }

            $question->refresh(); // Ensure latest data
            Log::info("Question updated successfully: ID {$id}", $data);

            return response()->json([
                'message' => 'Question updated successfully',
                'question' => [
                    'key' => $question->id,
                    'subject' => $question->subject,
                    'type' => $question->type,
                    'questionText' => $question->question_text,
                    'choices' => $question->choices,
                    'correctAnswer' => $question->correct_answer,
                    'image' => $question->image ? Storage::url($question->image) : null,
                    'selected' => false,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error("Error updating question ID {$id}: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function archive(Request $request)
    {
        try {
            $ids = $request->input('ids', []);
            $updated = Question::whereIn('id', $ids)->update(['is_archived' => true]);
            Log::info("Questions archived: " . json_encode($ids));
            return response()->json(['message' => 'Questions archived successfully', 'updated' => $updated], 200);
        } catch (\Exception $e) {
            Log::error("Error archiving questions: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function restore(Request $request)
    {
        try {
            $ids = $request->input('ids', []);
            $updated = Question::whereIn('id', $ids)->update(['is_archived' => false]);
            Log::info("Questions restored: " . json_encode($ids));
            return response()->json(['message' => 'Questions restored successfully', 'updated' => $updated], 200);
        } catch (\Exception $e) {
            Log::error("Error restoring questions: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Server Error', 'error' => $e->getMessage()], 500);
        }
    }

    public function parseUpload(Request $request)
    {
        Log::info('Using updated QuestionController v9 - 2025-08-22');

        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:docx,pdf|max:2048',
        ]);

        if ($validator->fails()) {
            Log::warning("File upload validation failed: " . json_encode($validator->errors()));
            return response()->json(['message' => 'Invalid file', 'errors' => $validator->errors()], 422);
        }

        $file = $request->file('file');
        $extension = $file->getClientOriginalExtension();
        $errors = [];
        $questions = [];

        try {
            $text = $this->parseFile($file, $extension);
            Log::debug('Raw file text before explode:', [$text]);
            $parsedQuestions = $this->parseQuestions($text);

            foreach ($parsedQuestions as $index => $q) {
                $validator = Validator::make($q, [
                    'subject' => 'required|in:Math,Science,English',
                    'type' => 'required|in:Multiple Choice,Fill in the Blank,Problem Solving,Essay',
                    'question_text' => 'required|string',
                    'choices' => 'nullable|array|min:1',
                    'correct_answer' => 'nullable|string',
                ]);

                if ($validator->fails()) {
                    $errors[] = "Question " . ($index + 1) . ": " . implode(', ', $validator->errors()->all());
                    continue;
                }

                if ($q['type'] === 'Multiple Choice') {
                    if (empty($q['choices']) || count($q['choices']) < 2) {
                        $errors[] = "Question " . ($index + 1) . ": Multiple Choice questions must have at least 2 choices.";
                        continue;
                    }
                    if (empty($q['correct_answer']) || !in_array($q['correct_answer'], $q['choices'])) {
                        $errors[] = "Question " . ($index + 1) . ": Correct answer must be one of the choices for Multiple Choice.";
                        continue;
                    }
                } elseif (in_array($q['type'], ['Fill in the Blank', 'Problem Solving'])) {
                    if (empty($q['correct_answer'])) {
                        $errors[] = "Question " . ($index + 1) . ": {$q['type']} questions must have a correct answer.";
                        continue;
                    }
                    $q['choices'] = null;
                } elseif ($q['type'] === 'Essay') {
                    $q['choices'] = null;
                    $q['correct_answer'] = null;
                }

                try {
                    $question = Question::create($q);
                    $questions[] = [
                        'key' => $question->id,
                        'subject' => $question->subject,
                        'type' => $question->type,
                        'questionText' => $question->question_text,
                        'choices' => $question->choices,
                        'correctAnswer' => $question->correct_answer,
                        'image' => $question->image ? Storage::url($question->image) : null,
                        'selected' => false,
                    ];
                } catch (\Exception $e) {
                    $errors[] = "Question " . ($index + 1) . ": Failed to save - {$e->getMessage()}";
                }
            }

            return response()->json([
                'message' => 'File processed',
                'questions' => $questions,
                'errors' => $errors,
            ], $errors ? 422 : 201);
        } catch (\Exception $e) {
            Log::error("Error parsing file: {$e->getMessage()}\n{$e->getTraceAsString()}");
            return response()->json(['message' => 'Failed to parse file: ' . $e->getMessage()], 500);
        }
    }

    protected function parseFile($file, $extension)
    {
        $text = '';
        $path = $file->getPathname();

        if ($extension === 'docx') {
            $phpWord = WordIOFactory::load($path);
            foreach ($phpWord->getSections() as $section) {
                foreach ($section->getElements() as $element) {
                    if (method_exists($element, 'getText')) {
                        $text .= $element->getText() . "\n";
                    }
                }
            }
        } elseif ($extension === 'pdf') {
            $parser = new PdfParser();
            $pdf = $parser->parseFile($path);
            $text = $pdf->getText();
        }

        return $text;
    }

    protected function createQuestionObject($number, $subject, $questionText, $choices, $correctAnswer)
    {
        $questionText = trim($questionText ?? '');
        $correctAnswer = trim($correctAnswer ?? '');
        $choices = array_filter(array_map('trim', $choices ?? []), fn($c) => !empty($c));

        Log::debug("createQuestionObject inputs for question $number:", [
            'questionText' => $questionText,
            'choices' => $choices,
            'correctAnswer' => $correctAnswer,
            'subject' => $subject
        ]);

        $type = 'Essay';
        if (count($choices) >= 2) {
            $type = 'Multiple Choice';
        } elseif (strpos($questionText, '_') !== false && !empty($correctAnswer)) {
            $type = 'Fill in the Blank';
        } elseif (!empty($correctAnswer) && strpos($questionText, '_') === false && empty($choices)) {
            $type = 'Problem Solving';
        } elseif (empty($choices) && empty($correctAnswer)) {
            $type = 'Essay';
        }

        $data = [
            'subject' => $subject ?? 'Math',
            'type' => $type,
            'question_text' => $questionText,
            'choices' => $type === 'Multiple Choice' ? array_values($choices) : null,
            'correct_answer' => $type === 'Essay' ? null : ($correctAnswer ?: null),
        ];

        Log::debug("Determined type for question $number: $type", $data);

        $validator = Validator::make($data, [
            'subject' => 'required|in:Math,Science,English',
            'type' => 'required|in:Multiple Choice,Fill in the Blank,Problem Solving,Essay',
            'question_text' => 'required|string',
            'choices' => 'nullable|array|min:1',
            'correct_answer' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            Log::error("Question $number validation failed: " . implode(', ', $validator->errors()->all()), $data);
        }

        return $data;
    }

    protected function parseQuestions($text)
    {
        $lines = array_filter(array_map('trim', explode("\n", $text)), fn($line) => !empty($line));
        $questions = [];
        $currentQuestion = null;
        $currentSubject = null;
        $currentChoices = [];
        $correctAnswer = null;
        $questionNumber = 0;

        Log::debug('Raw lines from file:', array_map(fn($l) => ['line' => $l], $lines));

        foreach ($lines as $index => $line) {
            Log::debug("Processing line $index: $line");
            if (preg_match('/^Subject:\s*(.+)$/', $line, $matches)) {
                $currentSubject = trim($matches[1]);
                if (!in_array($currentSubject, ['Math', 'Science', 'English'])) {
                    $currentSubject = 'Math';
                }
                Log::debug("Set subject: $currentSubject");
            } elseif (preg_match('/^(\d+)\.\s*(.+)$/', $line, $matches)) {
                if ($currentQuestion) {
                    $q = $this->createQuestionObject(
                        $questionNumber,
                        $currentSubject,
                        $currentQuestion,
                        $currentChoices,
                        $correctAnswer
                    );
                    Log::debug("Parsed question $questionNumber:", $q);
                    $questions[] = $q;
                    $currentChoices = [];
                    $correctAnswer = null;
                }
                $questionNumber = (int)$matches[1];
                $currentQuestion = trim($matches[2]);
                Log::debug("Set question $questionNumber: $currentQuestion");
            } elseif (preg_match('/^[A-D]\.\s*(.+)$/', $line, $matches)) {
                $currentChoices[] = trim($matches[1]);
                Log::debug("Added choice: " . trim($matches[1]));
            } elseif (preg_match('/^Answer:\s*([A-D]\.\s*)?(.+)$/', $line, $matches)) {
                $correctAnswer = trim($matches[2]);
                if (isset($matches[1])) {
                    $choiceLetter = rtrim($matches[1], '.');
                    $correctAnswer = $currentChoices[ord($choiceLetter) - ord('A')] ?? trim($matches[2]);
                }
                Log::debug("Set correct answer: $correctAnswer");
                $q = $this->createQuestionObject(
                    $questionNumber,
                    $currentSubject,
                    $currentQuestion,
                    $currentChoices,
                    $correctAnswer
                );
                Log::debug("Parsed question $questionNumber:", $q);
                $questions[] = $q;
                $currentQuestion = null;
                $currentChoices = [];
                $correctAnswer = null;
                $questionNumber++;
            } else {
                Log::warning("Unrecognized line $index: $line");
            }
        }

        if ($currentQuestion) {
            $q = $this->createQuestionObject(
                $questionNumber,
                $currentSubject,
                $currentQuestion,
                $currentChoices,
                $correctAnswer
            );
            Log::debug("Parsed final question $questionNumber:", $q);
            $questions[] = $q;
        }

        return array_filter($questions, fn($q) => !empty($q['question_text']));
    }
}