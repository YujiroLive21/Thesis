<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ExamLinkMail extends Mailable
{
    use Queueable, SerializesModels;

    public $examinee;
    public $examLink;

    public function __construct($examinee, $examLink)
    {
        $this->examinee = $examinee;
        $this->examLink = $examLink;
    }

    public function build()
    {
        return $this->subject('Your FSUU Entrance Exam Link')
            ->view('emails.exam_link')
            ->with([
                'name' => $this->examinee->name,
                'examLink' => $this->examLink,
                'examDate' => $this->examinee->exam_date,
                'examTime' => $this->examinee->exam_time,
            ]);
    }
}
