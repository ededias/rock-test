<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class CategoryStoreUpdateTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
    }

    // store

    public function test_authenticated_user_can_create_a_category(): void
    {
        $this->actingAs($this->user)
            ->postJson('/api/categories', ['name' => 'New Category'])
            ->assertStatus(201)
            ->assertJsonFragment(['name' => 'New Category']);

        $this->assertDatabaseHas('categories', ['name' => 'New Category']);
    }

    public function test_unauthenticated_user_cannot_create_a_category(): void
    {
        $this->postJson('/api/categories', ['name' => 'Unauthorized'])
            ->assertStatus(401);
    }

    public function test_store_requires_name(): void
    {
        $this->actingAs($this->user)
            ->postJson('/api/categories', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    public function test_store_rejects_duplicate_category_name(): void
    {
        Category::factory()->create(['name' => 'Electronics']);

        $this->actingAs($this->user)
            ->postJson('/api/categories', ['name' => 'Electronics'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    // update

    public function test_authenticated_user_can_update_a_category(): void
    {
        $category = Category::factory()->create(['name' => 'Old Name']);

        $this->actingAs($this->user)
            ->putJson("/api/categories/{$category->id}", ['name' => 'Updated Name'])
            ->assertStatus(200)
            ->assertJsonFragment(['name' => 'Updated Name']);

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Updated Name']);
    }

    public function test_unauthenticated_user_cannot_update_a_category(): void
    {
        $category = Category::factory()->create();

        $this->putJson("/api/categories/{$category->id}", ['name' => 'Hacked'])
            ->assertStatus(401);
    }

    public function test_update_returns_404_for_nonexistent_category(): void
    {
        $this->actingAs($this->user)
            ->putJson('/api/categories/9999', ['name' => 'Ghost'])
            ->assertStatus(404);
    }

    public function test_update_rejects_name_already_used_by_another_category(): void
    {
        Category::factory()->create(['name' => 'Electronics']);
        $category = Category::factory()->create(['name' => 'Books']);

        $this->actingAs($this->user)
            ->putJson("/api/categories/{$category->id}", ['name' => 'Electronics'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    public function test_update_allows_keeping_same_name(): void
    {
        $category = Category::factory()->create(['name' => 'Electronics']);

        $this->actingAs($this->user)
            ->putJson("/api/categories/{$category->id}", ['name' => 'Electronics'])
            ->assertStatus(200);
    }

    // destroy

    public function test_authenticated_user_can_delete_a_category(): void
    {
        $category = Category::factory()->create();

        $this->actingAs($this->user)
            ->deleteJson("/api/categories/{$category->id}")
            ->assertStatus(204);

        $this->assertModelMissing($category);
    }

    public function test_unauthenticated_user_cannot_delete_a_category(): void
    {
        $category = Category::factory()->create();

        $this->deleteJson("/api/categories/{$category->id}")
            ->assertStatus(401);
    }

    public function test_delete_returns_404_for_nonexistent_category(): void
    {
        $this->actingAs($this->user)
            ->deleteJson('/api/categories/9999')
            ->assertStatus(404);
    }
}
