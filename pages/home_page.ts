import { Page, Locator } from '@playwright/test';

export class HomePage {
    readonly page: Page;
    readonly username: Locator;
    readonly logoutButton: Locator;
    readonly profile: Locator;

    constructor(page: Page) {
        this.page = page;
        this.username = page.getByTestId('nav-username');
        this.logoutButton = page.getByTestId('nav-logout');
        this.profile = page.getByTestId('nav-profile');
    }

    async acessarPerfil() {
        await this.profile.click();
    }
}