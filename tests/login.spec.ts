import { test, expect, TestInfo } from '@playwright/test';
import { LoginPage } from '../pages/login_page';
import { HomePage } from '../pages/home_page';
import { KathflixApi, ADMIN } from '../api_helper/kathflix_api';
import { catalogoPage } from '../pages/catalogo.page';
import { filmes } from '../teste_data_admin/filmes';

const SENHA_USUARIO_TESTE = 'senha123';
const CENARIOS_COM_USUARIO = [
    'Login com sucesso',
    'Acessar perfil do usuário',
    'Verifica se o catálogo está preenchido',
    'Cadastra filme e valida os dados no catálogo'
]

let loginPage: LoginPage;
let homePage: HomePage;
const api = new KathflixApi();
let prefixo:string;
let createUser:string;

function precisaDeUsuario(testInfo: TestInfo): boolean{
    return CENARIOS_COM_USUARIO.some((nome)=>
        testInfo.title.includes(nome)
    )
}

test.beforeEach(async ({page}, testInfo)=>{
    loginPage = new LoginPage(page);
    homePage = new HomePage(page)

    if(precisaDeUsuario(testInfo)){
        prefixo = `autologin-${Date.now()}-${testInfo.workerIndex}-`
        createUser = await api.createUser(prefixo, SENHA_USUARIO_TESTE)
    }

    await loginPage.acessarSite()
})

test.afterEach(async({page}, testInfo)=>{
    if(precisaDeUsuario(testInfo)){
        await api.limparPorPrefixo(prefixo)
    }
})

test('Login com sucesso', async({page})=>{
    //ACT
    await loginPage.login(createUser, SENHA_USUARIO_TESTE)
    //ASSERT
    await expect(page).toHaveURL(/home.html/)
    await expect(homePage.username).toHaveText('Usuario automacao')
})

test('Login com senha inválida', async({page})=>{
    //ACT
    await loginPage.login(ADMIN.email, 'SenhaErrada')
    //ASSERT
    await expect(loginPage.error).toHaveText('E-mail ou senha inválidos')
})

test('Acessar perfil do usuário', async({page})=>{
    //ACT
    await loginPage.login(createUser, SENHA_USUARIO_TESTE)
    //ASSERT
    await homePage.acessarPerfil()
    await expect(page).toHaveURL(/profile.html/)
    await expect(homePage.profile).toBeVisible()
    await homePage.acessarPerfil()
})

test.describe('Filmes do catálogo', ()=>{
    let idFilme: number | undefined;

    test.beforeAll(async()=>{
        await api.loginAdmin()
        const filmeCriado = await api.criarTitulo()
        idFilme = filmeCriado.id;
    })

    test.afterAll(async()=>{
        if (idFilme !== undefined) {
            await api.removerTitulo(idFilme)
        }
    })

    test.beforeEach(async()=>{
        await loginPage.login(createUser, SENHA_USUARIO_TESTE);
    })

    test('Verifica se o catálogo está preenchido', async({page})=>{
        const paginaCatalogo = new catalogoPage(page);
        await expect(paginaCatalogo.mensagemSemTitulos).toBeHidden();
        await expect(paginaCatalogo.cartoes.first()).toBeVisible();
    })

    test('Cadastra filme e valida os dados no catálogo', async({page})=>{
        const paginaCatalogo = new catalogoPage(page);
        const filme = filmes[0];
        await paginaCatalogo.buscarTitulo(filme.title);

        const cartaoFilme = paginaCatalogo.cartoes.filter({
            has: page.getByRole('heading', { name: filme.title, exact: true })
        }).first();
        await expect(cartaoFilme.getByRole('heading', { name: filme.title, exact: true })).toBeVisible();
        await expect(cartaoFilme).toContainText('Filme');
        await expect(cartaoFilme).toContainText(filme.genre);
        await expect(cartaoFilme).toContainText(String(filme.year));
        await paginaCatalogo.favoritarTitulo(filme.title);
    })
})
