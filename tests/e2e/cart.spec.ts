import { test, expect } from '@playwright/test';
import { CatalogPage } from '../../src/pages/CatalogPage';
import { CartPage } from '../../src/pages/CartPage';

test.describe('Módulo Carrito de Compras Avanzado (Ola 2)', () => {
  let catalogPage: CatalogPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    catalogPage = new CatalogPage(page);
    cartPage = new CartPage(page);
    await catalogPage.navigateTo('/cart/addItem?workingItemId=EST-6');
    await expect(page).toHaveURL(/\/cart/);
  });

  test('TC-CART-01: Actualizar cantidad de producto (1 -> 2) y verificar recálculo de subtotal', async () => {
    await cartPage.updateItemQuantity('EST-6', '2');
    await expect(cartPage.cartTable.first()).toContainText('$37.00');
    await expect(cartPage.subtotalText).toContainText('$37.00');
  });

  test('TC-CART-02: Remover ítem del carrito mediante botón Remove', async () => {
    await cartPage.removeItem('EST-6');
    await expect(cartPage.emptyCartMessage).toBeVisible();
    await expect(cartPage.subtotalText).toContainText('$0.00');
  });

  test('TC-CART-03: Ingresar cantidad 0 elimina el ítem y deja subtotal en $0.00', async ({ page }) => {
    await cartPage.updateItemQuantity('EST-6', '0');
    await expect(cartPage.emptyCartMessage).toBeVisible();
    await expect(cartPage.subtotalText).toContainText('$0.00');
    await expect(page.getByText(/Internal Server Error/i)).toHaveCount(0);
  });
});
