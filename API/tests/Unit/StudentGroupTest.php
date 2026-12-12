<?php

namespace Tests\Unit;

use App\Support\StudentGroup;
use PHPUnit\Framework\TestCase;

class StudentGroupTest extends TestCase
{
    public function test_percent_rounds_to_one_decimal(): void
    {
        $this->assertSame(33.3, StudentGroup::percent(1, 3));
        $this->assertSame(100.0, StudentGroup::percent(4, 4));
    }

    public function test_percent_of_an_empty_group_is_zero(): void
    {
        $this->assertSame(0.0, StudentGroup::percent(0, 0));
    }
}
