import { test, expect } from '@playwright/test';
import { RegisterPage, UserRegistrationData } from '../../src/pages/RegisterPage';
import { LoginPage } from '../../src/pages/LoginPage';
import { HomePage } from '../../src/pages/HomePage';
import { CatalogPage } from '../../src/pages/CatalogPage';
import { CartPage } from '../../src/pages/CartPage';
import { OrderPage } from '../../src/pages/OrderPage';

test.describe('Módulo Checkout y Seguridad de Órdenes (Ola 2)', () => {
  test('TC-ORDER-01: Acceso directo a /order/new sin sesión activa redirige a /account', async ({ page }) => {
    await page.goto('/order/new');
    await expect(page).toHaveURL(/\/account/);
    await expect(page.locator('input[name="signon"]')).toBeVisible();
  });

  test('TC-ORDER-02: Flujo de envío a dirección diferente (Ship to different address)', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const catalogPage = new CatalogPage(page);
    const cartPage = new CartPage(page);
    const orderPage = new OrderPage(page);

    const uniqueId = `U${Date.now().toString().slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
    const userPassword = 'P@ssw0rd2026!+';

    await registerPage.open();
    await registerPage.fillRegistrationForm({
      userId: uniqueId,
      newPassword: userPassword,
      repeatPassword: userPassword,
      firstName: 'Julio',
      lastName: 'Delamar',
      email: `julio_${uniqueId}@qa-testing.com`,
      phone: '+59899123456',
      address1: 'Av. 18 de Julio 1450',
      city: 'Montevideo',
      state: 'Montevideo',
      zip: '11200',
      country: 'Uruguay',
    } as UserRegistrationData);
    await registerPage.submitRegistration();

    await homePage.clickSignIn();
    await loginPage.login(uniqueId, userPassword);
    await expect(homePage.signOutLink).toBeVisible();

    await catalogPage.navigateTo('/cart/addItem?workingItemId=EST-6');
    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/\/order\/new/);

    await orderPage.fillPaymentDetails('4444555566667777', '12/28');
    await orderPage.shippingAddressCheckbox.check();
    await orderPage.clickContinue();

    await expect(orderPage.shipToFirstNameInput).toBeVisible();
    await orderPage.shipToFirstNameInput.fill('DestinatarioQA');
    await orderPage.clickContinue();

    await expect(orderPage.confirmButton).toBeVisible();
    await orderPage.clickConfirm();

    await expect(orderPage.orderConfirmationMessage).toBeVisible();
    await expect(orderPage.orderNumberHeading).toBeVisible();
    await expect(page.locator('#Catalog, #Content').first()).toContainText('DestinatarioQA');
  });
});
