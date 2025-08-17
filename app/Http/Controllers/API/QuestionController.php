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

        return response()->json($questions, 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'subject' => 'required|in:Math,Science,English',
            'type' => 'required|in:Multiple Choice,Fill in the Blank,Problem Solving,Essay',
            'question_text' => 'required|string',
            'choices' => 'required_if:type,Multiple Choice|array|min:1',
            'correct_answer' => 'required_if:type,Multiple Choice,Fill in the Blank,Problem Solving|string|nullable',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
        }

        $data = $request->only(['subject', 'type', 'question_text', 'choices', 'correct_answer']);
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('questions', 'public');
            $data['image'] = $path;
        }

        $question = Question::create($data);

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
    }

    public function update(Request $request, $id)
    {
        $question = Question::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'subject' => 'required|in:Math,Science,English',
            'type' => 'required|in:Multiple Choice,Fill in the Blank,Problem Solving,Essay',
            'question_text' => 'required|string',
            'choices' => 'required_if:type,Multiple Choice|array|min:1',
            'correct_answer' => 'required_if:type,Multiple Choice,Fill in the Blank,Problem Solving|string|nullable',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
        }

        $data = $request->only(['subject', 'type', 'question_text', 'choices', 'correct_answer']);
        if ($request->hasFile('image')) {
            if ($question->image) {
                Storage::disk('public')->delete($question->image);
            }
            $path = $request->file('image')->store('questions', 'public');
            $data['image'] = $path;
        }

        $question->update($data);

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
    }

    public function archive(Request $request)
    {
        $ids = $request->input('ids', []);
        Question::whereIn('id', $ids)->update(['is_archived' => true]);

        return response()->json(['message' => 'Questions archived successfully'], 200);
    }

    public function restore(Request $request)
    {
        $ids = $request->input('ids', []);
        Question::whereIn('id', $ids)->update(['is_archived' => false]);

        return response()->json(['message' => 'Questions restored successfully'], 200);
    }

    public function parseUpload(Request $request)
    {
        Log::info('Using updated QuestionController v4 - 2025-08-16');

        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:docx,pdf|max:2048',
        ]);

        if ($validator->fails()) {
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

                if ($q['type'] === 'Multiple Choice' && (empty($q['choices']) || count($q['choices']) < 2)) {
                    $errors[] = "Question " . ($index + 1) . ": Multiple Choice questions must have at least 2 choices.";
                    continue;
                }

                if (in_array($q['type'], ['Multiple Choice', 'Fill in the Blank', 'Problem Solving']) && empty($q['correct_answer'])) {
                    $errors[] = "Question " . ($index + 1) . ": {$q['type']} questions must have a correct answer.";
                    continue;
                }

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
            }

            return response()->json([
                'message' => 'File processed',
                'questions' => $questions,
                'errors' => $errors,
            ], $errors ? 422 : 201);
        } catch (\Exception $e) {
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
            'subject' => $subject ?? 'Unknown',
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
                    $currentSubject = null;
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
