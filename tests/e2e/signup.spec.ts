import { test, expect } from '@playwright/test';
import { RegisterPage, UserRegistrationData } from '../../src/pages/RegisterPage';
import { LoginPage } from '../../src/pages/LoginPage';
import { HomePage } from '../../src/pages/HomePage';

test.describe('Módulo Sign Up (Registro de Cuenta) - Migración Cucumber a Playwright', () => {
  let registerPage: RegisterPage;
  let loginPage: LoginPage;
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
  });

  test('TC-SIGNUP-01: Registro exitoso de nueva cuenta y verificación de login posterior', async ({ page }) => {
    const uniqueId = `U${Date.now().toString().slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
    const userPassword = 'P@ssw0rd2026!+';

    const userData: UserRegistrationData = {
      userId: uniqueId,
      newPassword: userPassword,
      repeatPassword: userPassword,
      firstName: 'Carlos',
      lastName: 'Tester',
      email: `qa_${uniqueId}@testpetstore.com`,
      phone: '+123456789',
      address1: 'Av. Principal 123',
      city: 'Bogota',
      state: 'Cundinamarca',
      zip: '110111',
      country: 'Colombia',
      languagePreference: 'english',
      favouriteCategory: 'DOGS',
      enableMyList: true,
      enableMyBanner: true,
    };

    // 1. Navegar al formulario de registro
    await registerPage.open();
    await expect(page).toHaveURL(/\/account\/new/);

    // 2. Llenar y enviar el formulario de registro
    await registerPage.fillRegistrationForm(userData);
    await registerPage.submitRegistration();

    // 3. El sistema redirige al catálogo o a la página principal
    await expect(page).toHaveURL(/\/catalog|\/account/);

    // 4. Iniciar sesión con la cuenta recién creada
    await homePage.clickSignIn();
    await loginPage.login(uniqueId, userPassword);

    // 5. Validación de éxito: el enlace Sign Out debe ser visible
    await expect(homePage.signOutLink).toBeVisible();

    // 6. Cierre de sesión limpio
    await homePage.clickSignOut();
    await expect(homePage.signInLink).toBeVisible();
  });

  test('TC-SIGNUP-02: Rechazo de registro cuando password y repeatedPassword no coinciden (DEF-01)', async ({ page }) => {
    test.fail(true, 'DEF-01: JPetStore Spring Boot no valida coincidencia de contraseñas y redirige 302 a /catalog');
    const uniqueId = `U${Date.now().toString().slice(-5)}${Math.random().toString(36).slice(2, 5)}`;

    await registerPage.open();
    await registerPage.fillRegistrationForm({
      userId: uniqueId,
      newPassword: 'P@ssw0rd2026!+',
      repeatPassword: 'DifferentPassword99!',
      firstName: 'Julio',
      lastName: 'Delamar',
      email: `mismatch_${uniqueId}@qa-testing.com`,
      phone: '+59899123456',
      address1: 'Av. 18 de Julio 1450',
      city: 'Montevideo',
      state: 'Montevideo',
      zip: '11200',
      country: 'Uruguay',
    });
    await registerPage.submitRegistration();

    await expect(page).toHaveURL(/\/account\/new/);
  });

  test('TC-SIGNUP-03: Rechazo de registro con userId duplicado', async ({ page }) => {
    const duplicateId = `U${Date.now().toString().slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
    const baseData: UserRegistrationData = {
      userId: duplicateId,
      newPassword: 'P@ssw0rd2026!+',
      repeatPassword: 'P@ssw0rd2026!+',
      firstName: 'Julio',
      lastName: 'Delamar',
      email: `dup_${duplicateId}@qa-testing.com`,
      phone: '+59899123456',
      address1: 'Av. 18 de Julio 1450',
      city: 'Montevideo',
      state: 'Montevideo',
      zip: '11200',
      country: 'Uruguay',
    };

    await registerPage.open();
    await registerPage.fillRegistrationForm(baseData);
    await registerPage.submitRegistration();
    await expect(page).toHaveURL(/\/catalog|\/account/);

    await registerPage.open();
    await registerPage.fillRegistrationForm(baseData);
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/account/new') && r.request().method() === 'POST'),
      registerPage.submitRegistration(),
    ]);

    // El servidor rechaza la clave duplicada (DEF-02: responde HTTP 500 DuplicateKeyException)
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test('TC-SIGNUP-04: Validación de registro con campos obligatorios vacíos', async ({ page }) => {
    await registerPage.open();
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/account/new') && r.request().method() === 'POST'),
      registerPage.submitRegistration(),
    ]);

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});
