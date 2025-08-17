<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Question;

class QuestionSeeder extends Seeder
{
    public function run()
    {
        Question::create([
            'subject' => 'Math',
            'type' => 'Multiple Choice',
            'question_text' => 'What is 2 + 2?',
            'choices' => ['2', '3', '4', '5'],
            'correct_answer' => '4',
            'is_archived' => false,
        ]);

        Question::create([
            'subject' => 'Science',
            'type' => 'Fill in the Blank',
            'question_text' => 'The chemical symbol for water is _.',
            'correct_answer' => 'H2O',
            'is_archived' => false,
        ]);
    }
}
