import axios from 'axios';
import jwtDecode from 'jwt-decode';

const getCodClienteFromToken = (token) => {
  const decoded = jwtDecode(token);
  return decoded.data.codCliente;
};

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
});

const apiError = ({ response }) => ({
  error: response?.data?.mensagem || 'Não foi possível acessar a API do Your Broker.',
});

const login = async ({ email, senha }) => (
  api.post('/credenciais/entrar', { email, senha })
    .then(({ data }) => ({ token: data.token }))
    .catch(apiError)
);

const signUp = async ({ nome, email, senha }) => (
  api.post('/credenciais/cadastrar', { nome, email, senha })
    .then(({ data }) => ({ token: data.token }))
    .catch(apiError)
);

const cliente = async (token) => (
  api.get(
    `/clientes/${getCodClienteFromToken(token)}`,
    { headers: { Authorization: `bearer ${token}` } },
  ).then(({ data }) => ({ data: data.data }))
    .catch(apiError)
);

const investimentos = async (token) => (
  api.get(
    `/clientes/${getCodClienteFromToken(token)}/investimentos`,
    { headers: { Authorization: `bearer ${token}` } },
  ).then(({ data }) => ({ data: data.data }))
    .catch(apiError)
);

const ativos = async ({ search = '', pag = 1 }) => (
  api.get(`/ativos?termo=${search}&pag=${pag}`)
    .then(({ data }) => ({ data: data.data }))
    .catch(apiError)
);

const ativo = async (codAtivo) => (
  api.get(`/ativos/${codAtivo}`)
    .then(({ data }) => ({ data: data.data }))
    .catch(apiError)
);

const transacao = async (token, { valor, tipo }) => (
  api.post(
    `/clientes/${getCodClienteFromToken(token)}/transacoes`,
    { valor, tipo },
    { headers: { Authorization: `bearer ${token}` } },
  ).then(({ data }) => ({ data: data.data }))
    .catch(apiError)
);

const operacao = async (token, { codAtivo, qtdeAtivo, tipo }) => (
  api.post(
    `/clientes/${getCodClienteFromToken(token)}/operacoes`,
    { codAtivo, qtdeAtivo, tipo },
    { headers: { Authorization: `bearer ${token}` } },
  ).then(({ data }) => ({ data: data.data }))
    .catch(apiError)
);

const yourBrokerAPI = {
  login,
  signUp,
  cliente,
  investimentos,
  ativos,
  ativo,
  transacao,
  operacao,
};

export default yourBrokerAPI;
