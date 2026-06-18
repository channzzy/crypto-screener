import ccxt from 'ccxt';

export const exchange = new ccxt.binanceusdm({
    enableRateLimit: true,
    timeout: 30000,
});