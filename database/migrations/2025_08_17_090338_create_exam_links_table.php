<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateExamLinksTable extends Migration
{
    public function up()
    {
        Schema::create('exam_links', function (Blueprint $table) {
            $table->id();
            $table->foreignId('examinee_id')->constrained()->onDelete('cascade');
            $table->string('token', 60)->unique();
            $table->date('exam_date');
            $table->string('exam_time');
            $table->timestamp('expires_at');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('exam_links');
    }
}
