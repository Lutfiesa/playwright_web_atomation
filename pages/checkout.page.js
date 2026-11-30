// @ts-check
import { expect } from '@playwright/test';

export class CheckoutPage {

    constructor(page) {
        this.page = page;
        this.cartLink = page.locator('[data-test="shopping-cart-link"]');
        this.checkoutButton = page.locator('[data-test="checkout"]');
        this.firstNameInput = page.locator('[data-test="firstName"]');
        this.lastNameInput = page.locator('[data-test="lastName"]');
        this.postalCodeInput = page.locator('[data-test="postalCode"]');
        this.continueButton = page.locator('[data-test="continue"]');
        this.errorMessage = page.locator('[data-test="error"]');
        this.finishButton = page.locator('[data-test="finish"]');
        this.completeHeader = page.locator('[data-test="complete-header"]');
        this.backHomeButton = page.locator('[data-test="back-to-products"]');
    }

    async goToCart() {
        await this.cartLink.click();
        await expect(this.page).toHaveURL(/cart/);
    }

    async clickCheckout() {
        await this.checkoutButton.click();
        await expect(this.page).toHaveURL(/checkout-step-one/);
    }

    async fillInformation(firstName, lastName, postalCode) {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.postalCodeInput.fill(postalCode);
        await this.continueButton.click();
    }

    async finishCheckout() {
        await expect(this.page).toHaveURL(/checkout-step-two/);
        await this.finishButton.click();
    }

    async validateCheckoutSuccess() {
        await expect(this.page).toHaveURL(/checkout-complete/);
        await expect(this.completeHeader).toHaveText('Thank you for your order!');
    }

    async validateErrorMessage(expectedMessage) {
        await expect(this.errorMessage).toContainText(expectedMessage);
    }
}
