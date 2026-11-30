// @ts-check
import { expect } from '@playwright/test';

export class InventoryPage {
    constructor(page) {
        this.page = page;
        this.title = page.locator('[data-test="title"]');
        this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
        this.cartLink = page.locator('[data-test="shopping-cart-link"]');
        this.backpackAddToCartButton = page.locator('[data-test="add-to-cart-sauce-labs-backpack"]');
        this.sortDropdown = page.locator('[data-test="product-sort-container"]');
        this.itemNames = page.locator('[data-test="inventory-item-name"]');
    }

    async validateInventoryPage() {
        await expect(this.page).toHaveURL(/inventory/);
        await expect(this.title).toHaveText('Products');
    }

    async goToCart() {
        await this.cartLink.click();
    }

    async addBackpackToCart() {
        await this.backpackAddToCartButton.click();
    }

    async addProductsToCart(count) {
        for (let i = 0; i < count; i++) {
            await this.page.getByRole('button', { name: 'Add to cart' }).first().click();
        }
    }

    async removeProductsFromCart(count) {
        for (let i = 0; i < count; i++) {
            await this.page.getByRole('button', { name: 'Remove' }).first().click();
        }
    }

    async validateCartBadge(expectedCount) {
        await expect(this.cartBadge).toHaveText(expectedCount);
    }

    async validateCartBadgeEmpty() {
        await expect(this.cartBadge).toBeHidden();
    }

    async selectSortOption(sortValue) {
        await this.sortDropdown.selectOption(sortValue);
    }

    async getAllProductNames() {
        return await this.itemNames.allTextContents();
    }

    async validateProductsSortedAtoZ() {
        const actualNames = await this.getAllProductNames();
        const expectedSortedNames = [...actualNames].sort();

        expect(actualNames).toEqual(expectedSortedNames);
    }
}
