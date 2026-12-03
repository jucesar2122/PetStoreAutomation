import { test, expect } from '@playwright/test';
import { RegisterPage, UserRegistrationData } from '../../src/pages/RegisterPage';
import { LoginPage } from '../../src/pages/LoginPage';
import { HomePage } from '../../src/pages/HomePage';
import { CatalogPage } from '../../src/pages/CatalogPage';
import { CartPage } from '../../src/pages/CartPage';

test.describe('Resiliencia de Carrito y Checkout ante Error HTTP 500', () => {
  test('TC-CART-500: Debe interceptar /order/new con error 500 y bloquear el flujo de compra', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const catalogPage = new CatalogPage(page);
    const cartPage = new CartPage(page);

    const uniqueId = `U${Date.now().toString().slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
    const userPassword = 'P@ssw0rd2026!+';

    await registerPage.open();
    await registerPage.fillRegistrationForm({
      userId: uniqueId,
      newPassword: userPassword,
      repeatPassword: userPassword,
      firstName: 'Julio',
      lastName: 'Delamar',
      email: 'julio_' + uniqueId + '@qa-testing.com',
      phone: '+59899123456',
      address1: 'Av. 18 de Julio 1450',
      city: 'Montevideo',
      state: 'Montevideo',
      zip: '11200',
      country: 'Uruguay',
      languagePreference: 'english',
      favouriteCategory: 'DOGS',
      enableMyList: true,
      enableMyBanner: true,
    } as UserRegistrationData);
    await registerPage.submitRegistration();
    await homePage.clickSignIn();
    await loginPage.login(uniqueId, userPassword);

    await homePage.openCatalog();
    await catalogPage.selectCategory('DOGS');
    await catalogPage.selectProduct('K9-BD-01');
    await catalogPage.addItemToCart('EST-6');
    await expect(page).toHaveURL(/\/cart/);

    let interceptedCount = 0;

    await page.route(/order\/new/i, async (route) => {
      interceptedCount++;
      await route.fulfill({
        status: 500,
        contentType: 'text/html',
        body: '<h1>500 Internal Server Error</h1><p>Error simulado en el servicio de checkout (/order/new)</p>',
      });
    });

    await cartPage.proceedToCheckout();

    expect(interceptedCount, 'El interceptor de checkout (/order/new) debe haber capturado la petición').toBeGreaterThan(0);

    await expect(page.getByText(/500 Internal Server Error/i)).toBeVisible({ timeout: 5000 });
    await expect(page.locator('input[name="creditCard"]')).toHaveCount(0);
  });
});
