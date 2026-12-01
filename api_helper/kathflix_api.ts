import { ApiBase, Json } from './common_api';
import { filmes } from '../teste_data_admin/filmes';

export const BASE_URL = process.env.KATHFLIX_URL ?? 'http://localhost:3000';

export const ADMIN = {
    email: 'admin@kathflix.com',
    password: 'admin123'
}

export interface Titulo {
    id: number;
    type: 'movie' | 'series';
    title: string;
    description?: string;
    year?: number | null;
    genre: string;
    cover_url?: string;
    video_url?: string | null;
    is_new?: boolean;
    favorite?: boolean;
}

export class KathflixApi extends ApiBase {
    constructor(baseUrl: string = BASE_URL) {
        super(baseUrl);
    }

    // Autenticação do usuário e obtenção do token de autenticação
    async login(email: string, password: string): Promise<string> {
        const r = await this.post<{ token: string }>('/api/auth/login', { email, password });
        this.token = r.token;
        return r.token;
    }

    loginAdmin(): Promise<string> {
        return this.login(ADMIN.email, ADMIN.password);
    }

    //setup / teardown
    resetDatabase(): Promise<void> {
        return this.post('/api/test/reset');
    }

    // Criação de um novo usuário comum no banco de dados e devolve um email, O email começa com um prefixo, para o cleanup achar depois.
    async createUser(prefixo:string , password: string, extra:Json = {}): Promise<string> {
        const email = `${prefixo}user@kathflix.com`;
        await this.post('/api/test/seed', { 
            users: [{
                    name:'Usuario automacao', 
                    email, 
                    password,
                    role: 'user', 
                    ...extra 
                }]
        });

        return email;
    }

    // Remove usuarios que começam com o prefixo.
    limparPorPrefixo(prefixo:string): Promise<void> {
        return this.delete('/api/test/cleanup', { prefix: prefixo });
    }

    criarTitulo(): Promise<Titulo> {
        return this.post<Titulo>('/api/admin/titles', filmes[0]);
    }

    removerTitulo(id: number): Promise<void> {
        return this.delete<void>(`/api/admin/titles/${id}`);
    }
}
