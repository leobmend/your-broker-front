import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import './style.css';

import { useHistory } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import yourBrokerAPI from '../../utils/your.broker.api';
import Header from '../../components/Header';
import moneyFormat from '../../utils/money.format';

const Stock = ({ token, match: { params: { codAtivo } } }) => {
  const [user, setUser] = useState({});
  const [held, setHeld] = useState(0);
  const [stock, setStock] = useState({});
  const [quantity, setQuantity] = useState(0);
  const [pending, setPending] = useState(false);
  const history = useHistory();

  useEffect(() => {
    if (!token) {
      history.replace('/');
      return;
    }
    Promise.all([
      yourBrokerAPI.cliente(token),
      yourBrokerAPI.investimentos(token),
      yourBrokerAPI.ativo(codAtivo),
    ]).then(([client, portfolio, quote]) => {
      const error = client.error || portfolio.error || quote.error;
      if (error) {
        toast.error(error);
        return;
      }
      const position = portfolio.data.find((item) => item.codAtivo === codAtivo);
      setUser(client.data);
      setHeld(position?.qtdeAtivo ?? 0);
      setStock(quote.data);
    }).catch(() => history.replace('/'));
  }, [token, codAtivo, history]);

  const operation = async (tipo) => {
    setPending(true);
    const { data, error } = await yourBrokerAPI.operacao(
      token, { codAtivo, qtdeAtivo: quantity, tipo },
    );
    setPending(false);
    if (error) {
      toast.error(error);
      return;
    }

    const change = tipo === 'compra' ? data.qtdeAtivo : -data.qtdeAtivo;
    const cash = Math.round(user.saldo * 100) - change * Math.round(data.valor * 100);
    setUser({ ...user, saldo: cash / 100 });
    setHeld(held + change);
    setStock({ ...stock, valor: data.valor, qtdeAtivo: stock.qtdeAtivo - change });
    toast.success(`Operação confirmada a ${moneyFormat(data.valor)} por ação.`);
  };

  const renderPage = () => (
    <>
      <div><Toaster /></div>
      <main className="page Stock">
        <Header
          user={ user }
          menu={ { first: 'investimentos', second: 'ativos', third: 'transacoes' } }
        />
        <h4 className="bg">
          <span className="label">minhas ações</span>
          { held }
        </h4>
        <h4 className="bg">
          <span className="label">qtde corretora</span>
          { stock.qtdeAtivo }
        </h4>
        <h4 className="bg">
          <span className="label">{ `preço de ${codAtivo}` }</span>
          { moneyFormat(stock.valor) }
        </h4>
        <div className="bg operation">
          <span className="label">{ quantity ? 'quantidade' : '' }</span>
          <input
            type="number"
            placeholder="Quantidade"
            pattern="\d+"
            value={ quantity || '' }
            onChange={ ({ target }) => setQuantity(Number(target.value)) }
            autoComplete="off"
          />
          {
            quantity ? (
              <div>
                <span className="label">total estimado</span>
                <h4>{ moneyFormat(stock.valor * quantity) }</h4>
              </div>
            ) : <div />
          }
          <div className="operation-btns">
            <button
              type="button"
              className="button"
              disabled={ pending || !stock.codAtivo }
              onClick={ () => operation('compra') }
            >
              Comprar
            </button>
            <button
              type="button"
              className="button"
              disabled={ pending || !stock.codAtivo }
              onClick={ () => operation('venda') }
            >
              Vender
            </button>
          </div>
        </div>
      </main>
    </>
  );

  return renderPage();
};

Stock.propTypes = {
  token: PropTypes.string.isRequired,
};

export default Stock;
