// @ts-check
import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import userData from '../test-data/userLogin.json';

let username = userData.validUsers.username
let password = userData.validUsers.password

test('Sort products by name A to Z', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(username, password);
    await inventoryPage.validateInventoryPage();

    await inventoryPage.selectSortOption('az');

    await inventoryPage.validateProductsSortedAtoZ();
});
