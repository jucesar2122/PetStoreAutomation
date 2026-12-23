import { test, expect } from '@playwright/test';
import { RegisterPage, UserRegistrationData } from '../../src/pages/RegisterPage';
import { LoginPage } from '../../src/pages/LoginPage';
import { HomePage } from '../../src/pages/HomePage';
import { CatalogPage } from '../../src/pages/CatalogPage';
import { CartPage } from '../../src/pages/CartPage';
import { OrderPage } from '../../src/pages/OrderPage';

test.describe('Flujo Completo E2E: Registro ➔ Login ➔ Catálogo ➔ Carrito ➔ Proceso de Compra', () => {
  let registerPage: RegisterPage;
  let loginPage: LoginPage;
  let homePage: HomePage;
  let catalogPage: CatalogPage;
  let cartPage: CartPage;
  let orderPage: OrderPage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    catalogPage = new CatalogPage(page);
    cartPage = new CartPage(page);
    orderPage = new OrderPage(page);
  });

  test('TC-E2E-01: Proceso Completo de Usuario: Creación de cuenta, compra de mascota y confirmación de orden', async ({ page }) => {
    // -------------------------------------------------------------------------
    // PASO 1: Registro Completo con TODOS los campos (User, Account y Profile)
    // -------------------------------------------------------------------------
    const uniqueId = `U${Date.now().toString().slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
    const userPassword = 'P@ssw0rd2026!+';

    const fullUserData: UserRegistrationData = {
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
      languagePreference: 'english',
      favouriteCategory: 'DOGS',
      enableMyList: true,
      enableMyBanner: true,
    };

    // 1. Abrir formulario de registro
    await registerPage.open();
    await expect(page).toHaveURL(/\/account\/new/);

    // 2. Llenar TODOS los campos exhaustivamente
    await registerPage.fillRegistrationForm(fullUserData);
    await registerPage.submitRegistration();

    // Redirige al catálogo con cuenta creada
    await expect(page).toHaveURL(/\/catalog|\/account/);

    // -------------------------------------------------------------------------
    // PASO 2: Inicio de Sesión
    // -------------------------------------------------------------------------
    await homePage.clickSignIn();
    await loginPage.login(uniqueId, userPassword);

    // Verificar sesión activa
    await expect(homePage.signOutLink).toBeVisible();

    // -------------------------------------------------------------------------
    // PASO 3: Navegación por el Catálogo (Mascotas - DOGS ➔ Bulldog)
    // -------------------------------------------------------------------------
    await homePage.openCatalog();
    await catalogPage.selectCategory('DOGS');
    await expect(page).toHaveURL(/viewCategory.*DOGS/);

    // Seleccionar Bulldog (K9-BD-01)
    await catalogPage.selectProduct('K9-BD-01');
    await expect(page).toHaveURL(/viewProduct.*K9-BD-01/);

    // -------------------------------------------------------------------------
    // PASO 4: Agregar al Carrito de Compras
    // -------------------------------------------------------------------------
    // Agregar Bulldog macho (Item EST-6)
    await catalogPage.addItemToCart('EST-6');
    await expect(page).toHaveURL(/\/cart/);

    // Solución al Strict Mode de Playwright:
    // En lugar de locator('text=Bulldog') genérico que colisiona con el panel lateral,
    // validamos que la tabla del carrito contenga el producto Bulldog
    await expect(page.locator('#Cart, table').first()).toContainText('Bulldog');
    await expect(page.locator('#Cart, table').first()).toContainText('EST-6');
    await expect(page.locator('#Cart, table').first()).toContainText('$18.50');

    // -------------------------------------------------------------------------
    // PASO 5: Pago con tarjeta, confirmación y comprobante de la orden
    // -------------------------------------------------------------------------
    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/\/order\/new/);
    await expect(orderPage.cardNumberInput).toBeVisible();
    // El checkout solo ofrece tarjeta. No hay pago en efectivo.
    await expect(orderPage.cardTypeSelect).toBeVisible();
    await expect(page.getByText(/cash|efectivo/i)).toHaveCount(0);

    const tarjeta = '4444555566667777';
    await orderPage.fillPaymentDetails(tarjeta, '12/28');
    await orderPage.clickContinue();

    await expect(orderPage.confirmButton).toBeVisible();
    await orderPage.clickConfirm();

    await expect(orderPage.orderConfirmationMessage).toBeVisible();
    await expect(orderPage.orderNumberHeading).toBeVisible();
    const numeroOrden = await orderPage.leerNumeroDeOrden();

    // El comprobante debe mostrar cómo se pagó, qué se compró y el importe.
    await expect(orderPage.contenido).toContainText('Payment Details');
    await expect(orderPage.contenido).toContainText('Visa');
    await expect(orderPage.contenido).toContainText(tarjeta);
    await expect(orderPage.contenido).toContainText('12/28');
    await expect(orderPage.contenido).toContainText('EST-6');
    await expect(orderPage.contenido).toContainText('Male Adult Bulldog');
    await expect(orderPage.contenido).toContainText('Total: $18.50');

    // -------------------------------------------------------------------------
    // PASO 6: La orden queda en My Orders con el mismo pago y el mismo total
    // -------------------------------------------------------------------------
    await homePage.myAccountLink.click();
    await orderPage.abrirMisOrdenes();
    await expect(page).toHaveURL(/\/order\/list/);
    await expect(page.getByRole('link', { name: numeroOrden })).toBeVisible();
    await expect(page.locator('body')).toContainText('$18.50');

    await orderPage.abrirOrden(numeroOrden);
    await expect(page).toHaveURL(new RegExp(`/order/view\\?orderId=${numeroOrden}`));
    await expect(orderPage.contenido).toContainText(`Order #${numeroOrden}`);
    await expect(orderPage.contenido).toContainText('Visa');
    await expect(orderPage.contenido).toContainText(tarjeta);
    await expect(orderPage.contenido).toContainText('Male Adult Bulldog');
    await expect(orderPage.contenido).toContainText('Total: $18.50');

    // -------------------------------------------------------------------------
    // PASO 7: Cierre de Sesión Limpio
    // -------------------------------------------------------------------------
    await homePage.clickSignOut();
    await expect(homePage.signInLink).toBeVisible();
  });
});
