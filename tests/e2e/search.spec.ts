import { test, expect } from '@playwright/test';
import { HomePage } from '../../src/pages/HomePage';

test.describe('Módulo Buscador de Catálogo (Ola 2)', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.openCatalog();
  });

  test('TC-SEARCH-01: Búsqueda exitosa por palabra clave válida (Bulldog)', async ({ page }) => {
    await homePage.searchProduct('Bulldog');
    await expect(page).toHaveURL(/\/catalog\/searchProducts/);
    await expect(page.locator('#Catalog')).toContainText('K9-BD-01');
    await expect(page.locator('#Catalog')).toContainText('Bulldog');
  });

  test('TC-SEARCH-02: Búsqueda sin coincidencias muestra tabla vacía sin error 500', async ({ page }) => {
    await homePage.searchProduct('DragonInexistente999');
    await expect(page).toHaveURL(/\/catalog\/searchProducts/);
    await expect(page.locator('#Catalog table a')).toHaveCount(0);
    await expect(page.getByText(/Internal Server Error/i)).toHaveCount(0);
  });

  test('TC-SEARCH-03: Búsqueda con texto vacío o espacios en blanco', async ({ page }) => {
    await homePage.searchProduct('   ');
    await expect(page).toHaveURL(/\/catalog\/searchProducts/);
    await expect(page.locator('#Catalog table a')).toHaveCount(0);
    await expect(page.getByText(/Internal Server Error/i)).toHaveCount(0);
  });
});
