import { expect, Locator, Page } from '@playwright/test';

export class catalogoPage {
    readonly page: Page;
    readonly buscarFilme: Locator;
    readonly cartoes: Locator;
    readonly mensagemSemTitulos: Locator;

    constructor(page: Page) {
        this.page = page;
        this.buscarFilme = page.getByTestId('search-input');
        this.cartoes = page.getByRole('article');
        this.mensagemSemTitulos = page.getByText('Nenhum título encontrado', { exact: true });
    }

    async buscarTitulo(titulo: string) {
        await this.buscarFilme.fill(titulo);
        await this.buscarFilme.press('Enter');
    }

    async favoritarTitulo(titulo: string) {
        const cartao = this.cartoes.filter({
            has: this.page.getByRole('heading', { name: titulo, exact: true })
        }).first();
        await expect(cartao).toBeVisible();
        await cartao.getByRole('button', { name: /Favoritar/ }).click();
    }
}
