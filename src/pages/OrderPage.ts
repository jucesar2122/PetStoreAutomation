import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class OrderPage extends BasePage {
  readonly cardTypeSelect: Locator;
  readonly cardNumberInput: Locator;
  readonly expiryDateInput: Locator;
  readonly continueButton: Locator;
  readonly confirmButton: Locator;
  readonly shippingAddressCheckbox: Locator;
  readonly shipToFirstNameInput: Locator;
  readonly orderConfirmationMessage: Locator;
  readonly orderNumberHeading: Locator;
  readonly contenido: Locator;
  readonly misOrdenesLink: Locator;

  constructor(page: Page) {
    super(page);
    this.cardTypeSelect = page.locator('select[name="cardType"], select[name="order.cardType"]');
    this.cardNumberInput = page.locator('input[name="creditCard"], input[name="order.creditCard"]');
    this.expiryDateInput = page.locator('input[name="expiryDate"], input[name="order.expiryDate"]');
    this.continueButton = page.locator('input[name="newOrder"], input[value="Continue"]').first();
    this.confirmButton = page.locator('input[value="Confirm"], button:has-text("Confirm"), a:has-text("Confirm")').first();
    this.shippingAddressCheckbox = page.locator('input[name="shippingAddressRequired"]');
    this.shipToFirstNameInput = page.locator('input[name="shipToFirstName"]');
    this.orderConfirmationMessage = page.getByText(/Thank you, your order has been submitted/i);
    this.orderNumberHeading = page.getByText(/Order #\d+/i);
    this.contenido = page.locator('#Catalog, #Content').first();
    this.misOrdenesLink = page.getByRole('link', { name: /my orders/i });
  }

  /** Lee el número de la orden confirmada. Falla si la pantalla no lo muestra. */
  async leerNumeroDeOrden(): Promise<string> {
    const texto = await this.orderNumberHeading.innerText();
    const numero = texto.match(/Order #(\d+)/i)?.[1];
    if (!numero) {
      throw new Error(`La confirmación no muestra un número de orden: ${texto}`);
    }
    return numero;
  }

  async abrirMisOrdenes() {
    await this.misOrdenesLink.click();
  }

  async abrirOrden(numero: string) {
    await this.page.locator(`a[href*="orderId=${numero}"]`).click();
  }

  async fillPaymentDetails(cardNumber: string = '999999999999', expiry: string = '12/28') {
    if (await this.cardNumberInput.isVisible()) {
      await this.cardNumberInput.clear();
      await this.cardNumberInput.fill(cardNumber);
    }
    if (await this.expiryDateInput.isVisible()) {
      await this.expiryDateInput.clear();
      await this.expiryDateInput.fill(expiry);
    }
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async clickConfirm() {
    await this.confirmButton.click();
  }

  async isOrderSubmitted(): Promise<boolean> {
    return await this.orderConfirmationMessage.isVisible();
  }
}
