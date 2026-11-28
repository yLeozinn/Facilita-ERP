import { API_URL } from '@/services/api'

const MSG_SEM_CONEXAO = 'Não foi possível conectar ao servidor. Verifique sua rede e tente novamente.'

export const loginUser = async (email: string, senha: string) => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, senha }),
    });
  } catch {
    // falha de rede/CORS/firewall: o fetch nem chega a ter uma resposta
    throw new Error(MSG_SEM_CONEXAO);
  }

  if (response.status === 401) {
    throw new Error('E-mail ou senha incorretos.');
  }
  if (!response.ok) {
    throw new Error('Erro no servidor. Tente novamente em instantes.');
  }

  return await response.json();
}

export const cadastrarUser = async (dadosUsuario: Record<string, any>) => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/auth/cadastrar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dadosUsuario),
    });
  } catch {
    throw new Error(MSG_SEM_CONEXAO);
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Erro ao realizar o cadastro. Verifique os dados e tente novamente.');
  }

  return response.ok;
};