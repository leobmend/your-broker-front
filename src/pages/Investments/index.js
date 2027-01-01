import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import { useHistory } from 'react-router-dom';
import yourBrokerAPI from '../../utils/your.broker.api';

import moneyFormat from '../../utils/money.format';
import Header from '../../components/Header';
import List from '../../components/List';

const Investments = ({ token }) => {
  const [user, setUser] = useState({});
  const [investments, setInvestments] = useState(null);
  const [error, setError] = useState('');

  const history = useHistory();

  useEffect(() => {
    if (!token) {
      history.replace('/');
      return;
    }

    Promise.all([yourBrokerAPI.cliente(token), yourBrokerAPI.investimentos(token)])
      .then(([client, portfolio]) => {
        if (client.error || portfolio.error) {
          setError(client.error || portfolio.error);
          return;
        }
        setUser(client.data);
        setInvestments(portfolio.data.filter((item) => item.qtdeAtivo));
      })
      .catch(() => history.replace('/'));
  }, [token, history]);

  if (error) return <p role="alert">{ error }</p>;
  if (!investments) return <p role="status">Carregando carteira…</p>;

  const renderPage = () => (
    <main className="page Investments">
      <Header user={ user } menu={ { first: 'ativos', second: 'transacoes' } } />
      { !investments.length && (
        <p role="status">
          Sua carteira está vazia.
          { user.saldo ? ' Escolha uma ação em Ativos Disponíveis.'
            : ' Para começar, faça um depósito em Depositar / Sacar.' }
        </p>
      ) }
      <List
        headers={ ['ticker', 'qtde', 'valor', 'total'] }
        items={ investments.map((item) => (
          {
            ...item,
            valor: moneyFormat(item.valor),
            total: moneyFormat(item.valor * item.qtdeAtivo),
          }
        )) }
      />
    </main>
  );

  return renderPage();
};

Investments.propTypes = {
  token: PropTypes.string.isRequired,
};

export default Investments;
