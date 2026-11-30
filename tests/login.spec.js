// @ts-check
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import userData from '../test-data/userLogin.json';

// const dataLoginTest = [
// {
//     username: 'standard_userrr',
//     password: 'secret_sauce',
//     alert: 'Epic sadface: Username and password do not match any user in this service'
// },
// {
//     username: '',
//     password: 'secret_sauce',
//     alert: 'Epic sadface: Username is required'
// },
// {
//     username: 'standard_user',
//     password: '',
//     alert: 'Epic sadface: Password is required'
// },
// {
//     username: '',
//     password: '',
//     alert: 'Epic sadface: Username is required'
// }
// ]

test('Valid Login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    let username = userData.validUsers.username
    let password = userData.validUsers.password

    await loginPage.goto();
    await loginPage.login(username, password);
    await inventoryPage.validateInventoryPage();
});

test('Failed Login', async ({ page }) => {
    const loginPage = new LoginPage(page);

    for (const data of userData.invalidUsers) {
        let username = data.username
        let password = data.password
        let alert = data.alert

        await loginPage.goto();
        await loginPage.login(username, password);
        await loginPage.validateErrorMessage(alert)
    }
});