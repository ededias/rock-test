<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class ProductStoreUpdateTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
    }

    // store

    public function test_authenticated_user_can_create_a_product(): void
    {
        $category = Category::factory()->create();

        $payload = [
            'name' => 'Test Product',
            'description' => 'A great product.',
            'price' => 49.99,
            'category_id' => $category->id,
            'image_url' => 'https://example.com/image.jpg',
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/products', $payload);

        $response->assertStatus(201)
            ->assertJsonFragment(['name' => 'Test Product'])
            ->assertJsonFragment(['id' => $category->id]);

        $this->assertDatabaseHas('products', ['name' => 'Test Product', 'category_id' => $category->id]);
    }

    public function test_unauthenticated_user_cannot_create_a_product(): void
    {
        $category = Category::factory()->create();

        $this->postJson('/api/products', [
            'name' => 'Unauthorized Product',
            'price' => 10.00,
            'category_id' => $category->id,
        ])->assertStatus(401);
    }

    public function test_store_requires_name(): void
    {
        $category = Category::factory()->create();

        $this->actingAs($this->user)
            ->postJson('/api/products', ['price' => 10.00, 'category_id' => $category->id])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    public function test_store_requires_price(): void
    {
        $category = Category::factory()->create();

        $this->actingAs($this->user)
            ->postJson('/api/products', ['name' => 'Product', 'category_id' => $category->id])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['price']);
    }

    public function test_store_requires_valid_category(): void
    {
        $this->actingAs($this->user)
            ->postJson('/api/products', ['name' => 'Product', 'price' => 10.00, 'category_id' => 9999])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['category_id']);
    }

    public function test_store_requires_non_negative_price(): void
    {
        $category = Category::factory()->create();

        $this->actingAs($this->user)
            ->postJson('/api/products', ['name' => 'Product', 'price' => -1, 'category_id' => $category->id])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['price']);
    }

    public function test_store_accepts_product_without_optional_fields(): void
    {
        $category = Category::factory()->create();

        $this->actingAs($this->user)
            ->postJson('/api/products', [
                'name' => 'Minimal Product',
                'price' => 5.00,
                'category_id' => $category->id,
            ])
            ->assertStatus(201);
    }

    // update

    public function test_authenticated_user_can_update_a_product(): void
    {
        $product = Product::factory()->create(['name' => 'Old Name']);

        $this->actingAs($this->user)
            ->putJson("/api/products/{$product->id}", ['name' => 'New Name'])
            ->assertStatus(200)
            ->assertJsonFragment(['name' => 'New Name']);

        $this->assertDatabaseHas('products', ['id' => $product->id, 'name' => 'New Name']);
    }

    public function test_unauthenticated_user_cannot_update_a_product(): void
    {
        $product = Product::factory()->create();

        $this->putJson("/api/products/{$product->id}", ['name' => 'Hacked'])
            ->assertStatus(401);
    }

    public function test_update_returns_404_for_nonexistent_product(): void
    {
        $this->actingAs($this->user)
            ->putJson('/api/products/9999', ['name' => 'Ghost'])
            ->assertStatus(404);
    }

    public function test_update_validates_category_exists(): void
    {
        $product = Product::factory()->create();

        $this->actingAs($this->user)
            ->patchJson("/api/products/{$product->id}", ['category_id' => 9999])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['category_id']);
    }

    public function test_patch_updates_product_partially(): void
    {
        $product = Product::factory()->create(['price' => 10.00]);

        $this->actingAs($this->user)
            ->patchJson("/api/products/{$product->id}", ['price' => 99.99])
            ->assertStatus(200)
            ->assertJsonFragment(['price' => '99.99']);
    }

    // destroy

    public function test_authenticated_user_can_delete_a_product(): void
    {
        $product = Product::factory()->create();

        $this->actingAs($this->user)
            ->deleteJson("/api/products/{$product->id}")
            ->assertStatus(204);

        $this->assertModelMissing($product);
    }

    public function test_unauthenticated_user_cannot_delete_a_product(): void
    {
        $product = Product::factory()->create();

        $this->deleteJson("/api/products/{$product->id}")
            ->assertStatus(401);
    }

    public function test_delete_returns_404_for_nonexistent_product(): void
    {
        $this->actingAs($this->user)
            ->deleteJson('/api/products/9999')
            ->assertStatus(404);
    }
}
