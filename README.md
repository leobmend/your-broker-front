# Your Broker · Interface React

Criei esta interface em julho de 2022 para demonstrar o [simulador de corretora do case XP/Trybe](https://github.com/leobmend/your-broker). A carteira mostra as ações do cliente e o valor de cada posição.

## Demonstração local

Inicie a API em `http://localhost:3001` seguindo o [guia do backend](https://github.com/leobmend/your-broker). Para usar outro endereço, defina `REACT_APP_API_URL` em `.env.local` antes de iniciar o React.

Use o ambiente original com Node.js 16 e npm 6. Na raiz do projeto, instale as dependências e inicie a aplicação.

```sh
npm ci
npm start
```

Em [localhost:3000](http://localhost:3000), clique em **Cadastrar** e use dados fictícios. Faça um depósito em **Depositar / Sacar**, escolha uma ação em **Ativos Disponíveis** e compre uma unidade. Confira o resultado em **Meus Investimentos**.

Os preços são de demonstração. Quando o serviço de cotações falha, a API gera valores aleatórios, e o preço confirmado pode mudar em relação à prévia.
