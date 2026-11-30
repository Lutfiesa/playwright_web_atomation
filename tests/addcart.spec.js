// @ts-check
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import userData from '../test-data/userLogin.json';

let username = userData.validUsers.username
let password = userData.validUsers.password

test('Add 1 product to cart', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);
    await inventoryPage.validateInventoryPage();

    await inventoryPage.addBackpackToCart();
    await inventoryPage.validateCartBadge('1');
});

test('Add 3 product to cart', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);
    await inventoryPage.validateInventoryPage();

    await inventoryPage.addProductsToCart(3);
    await inventoryPage.validateCartBadge('3');
});

test('Remove product from cart', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);
    await inventoryPage.validateInventoryPage();

    await inventoryPage.addProductsToCart(3);
    await inventoryPage.validateCartBadge('3');

    await inventoryPage.removeProductsFromCart(3);
    await inventoryPage.validateCartBadgeEmpty();
});
