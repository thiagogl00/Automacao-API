import { expect, Locator, Page } from '@playwright/test';

export class catalogoPage {
    readonly page: Page;
    readonly titulo: Locator;
    readonly categoria: Locator;
    readonly ano: Locator;
    readonly tipo: Locator;
    readonly descricao: Locator;
    readonly video: Locator;
    readonly capa: Locator;
    readonly adicionarCatalogo: Locator;
    readonly buscarFilme: Locator;
    readonly cartoes: Locator;
    readonly mensagemSemTitulos: Locator;

    constructor(page: Page) {
        this.page = page;
        this.titulo = page.getByTestId('title-name');
        this.categoria = page.getByTestId('title-genre');
        this.ano = page.getByTestId('title-year');
        this.tipo = page.getByTestId('title-type');
        this.descricao = page.getByTestId('title-description');
        this.video = page.getByTestId('title-video-url');
        this.capa = page.getByTestId('title-cover-url');
        this.adicionarCatalogo = page.getByTestId('admin-add-title');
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
