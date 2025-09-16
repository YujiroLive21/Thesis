<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProctorsTable extends Migration
{
    public function up()
    {
        Schema::create('proctors', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->date('assigned_date');
            $table->string('time_slot');
            $table->unsignedInteger('max_examinees')->default(20);
            $table->enum('status', ['Active', 'Unavailable', 'Completed'])->default('Active');
            $table->boolean('is_archived')->default(false);
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('proctors');
    }
}
