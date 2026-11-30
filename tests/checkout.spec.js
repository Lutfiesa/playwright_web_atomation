// @ts-check
import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import { CheckoutPage } from '../pages/checkout.page';
import userData from '../test-data/userLogin.json';
import userCheckoutData from '../test-data/userCheckout.json';

let username = userData.validUsers.username
let password = userData.validUsers.password
let firstName = userCheckoutData.firstName
let lastName = userCheckoutData.lastName
let postalCod = userCheckoutData.postalCod

test('Success checkout product', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);
    await inventoryPage.validateInventoryPage();

    await inventoryPage.addBackpackToCart();
    await inventoryPage.validateCartBadge('1');

    await checkoutPage.goToCart();
    await checkoutPage.clickCheckout();

    await checkoutPage.fillInformation(firstName, lastName, postalCod);

    await checkoutPage.finishCheckout();

    await checkoutPage.validateCheckoutSuccess();
});

test('Failed checkout with empty information', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);
    await inventoryPage.validateInventoryPage();
    await inventoryPage.addBackpackToCart();

    await checkoutPage.goToCart();
    await checkoutPage.clickCheckout();

    await checkoutPage.fillInformation('', '', '');

    await checkoutPage.validateErrorMessage('Error: First Name is required');
});
