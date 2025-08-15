import React, { useEffect, useState, useRef } from 'react';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { io } from 'socket.io-client';
import PropTypes from 'prop-types';

const LiveTicker = ({ symbol }) => {
  const [price, setPrice] = useState(null);
  const [prevPrice, setPrevPrice] = useState(null);
  const [status, setStatus] = useState('connecting');
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    setStatus('connecting');
    setError('');
    socketRef.current = io('http://localhost:5000', { transports: ['websocket'] });

    const socket = socketRef.current;

    const onConnect = () => setStatus('online');
    const onDisconnect = () => setStatus('error');
    const onConnectError = () => {
      setStatus('error');
      setError('Socket.IO connection failed');
    };
    const onPriceUpdate = (data) => {
      if (data.symbol === symbol) {
        setPrevPrice((prev) => price);
        setPrice(data.price);
        setLastUpdated(new Date());
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('price_update', onPriceUpdate);

    // Optionally, subscribe to symbol
    // socket.emit('subscribe', { symbol });

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('price_update', onPriceUpdate);
      socket.disconnect();
    };
    // eslint-disable-next-line
  }, [symbol]);

  // Flash animation on price change
  const [flash, setFlash] = useState('');
  useEffect(() => {
    if (prevPrice !== null && price !== null && price !== prevPrice) {
      setFlash(price > prevPrice ? 'bg-green-900' : 'bg-red-900');
      const timeout = setTimeout(() => setFlash(''), 400);
      return () => clearTimeout(timeout);
    }
  }, [price, prevPrice]);

  const direction = prevPrice !== null && price !== null
    ? price > prevPrice
      ? 'up'
      : price < prevPrice
      ? 'down'
      : 'flat'
    : 'flat';

  return (
    <div
      className={`rounded-2xl shadow-lg px-6 py-4 flex flex-col items-center transition-all duration-200
        ${flash} 
        ${direction === 'up' ? 'border-l-4 border-green-400' : direction === 'down' ? 'border-l-4 border-red-400' : 'border-l-4 border-gray-700'}
        bg-gradient-to-br from-gray-900 to-gray-800
      `}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="font-semibold text-lg tracking-wide">{symbol}</span>
        {direction === 'up' && <FiTrendingUp className="text-green-400" />}
        {direction === 'down' && <FiTrendingDown className="text-red-400" />}
      </div>
      <div className="text-3xl font-bold flex items-center gap-2" aria-live="polite">
        {price !== null ? (
          <span className={direction === 'up' ? 'text-green-400' : direction === 'down' ? 'text-red-400' : 'text-white'}>
            ₹{price}
          </span>
        ) : (
          <span className="animate-pulse text-gray-400">Loading...</span>
        )}
      </div>
      <div className="mt-2 text-xs text-gray-400">
        {status === 'connecting' && 'Connecting...'}
        {status === 'online' && (
          <>
            Live{lastUpdated && (
              <span className="ml-2 text-gray-500">
                (updated {lastUpdated.toLocaleTimeString()})
              </span>
            )}
          </>
        )}
        {status === 'error' && <span className="text-red-400">{error || 'Disconnected'}</span>}
      </div>
    </div>
  );
};

LiveTicker.propTypes = {
  symbol: PropTypes.string.isRequired,
};

export default LiveTicker;
