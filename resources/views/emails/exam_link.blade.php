<!-- resources/views/emails/exam_link.blade.php (New: Email template) -->

<!DOCTYPE html>
<html>
<head>
    <title>Your FSUU Entrance Exam Link</title>
</head>
<body>
    <p>Dear {{ $name }},</p>
    <p>Your application for the FSUU Entrance Exam has been received successfully.</p>
    <p>Your exam is scheduled for {{ $examDate }} at {{ $examTime }}.</p>
    <p>Please use the following one-time link to access your exam:</p>
    <a href="{{ $examLink }}">{{ $examLink }}</a>
    <p>This link is valid for 24 hours and can only be used once. If you do not receive this email or encounter issues, please contact support at noreply@fsuu.edu.</p>
    <p>Best regards,<br>FSUU Admissions Team</p>
</body>
</html>