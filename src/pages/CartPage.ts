import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly proceedToCheckoutButton: Locator;
  readonly updateCartButton: Locator;
  readonly cartTable: Locator;
  readonly subtotalText: Locator;
  readonly emptyCartMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.proceedToCheckoutButton = page.getByRole('link', { name: /proceed to checkout/i });
    this.updateCartButton = page.locator('input[name="updateCartQuantities"], input[value="Update Cart"]').first();
    this.cartTable = page.locator('#Cart, table');
    this.subtotalText = page.locator('text=/Sub Total:/i');
    this.emptyCartMessage = page.getByText(/Your cart is empty/i);
  }

  async open() {
    await this.navigateTo('/cart');
  }

  async proceedToCheckout() {
    await this.proceedToCheckoutButton.click();
  }

  async updateItemQuantity(itemId: string, quantity: string) {
    await this.page.locator(`#Cart input[name="${itemId}"]`).fill(quantity);
    await this.updateCartButton.click();
  }

  async removeItem(itemId: string) {
    await this.page.locator(`a[href*="removeItem"][href*="${itemId}"]`).first().click();
  }

  async hasItem(itemNameOrId: string): Promise<boolean> {
    const content = await this.cartTable.textContent();
    return content ? content.includes(itemNameOrId) : false;
  }
}
