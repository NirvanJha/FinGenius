import os
import yfinance as yf
import requests
import logging

def fetch_stock_data(ticker):
    """
    Fetches the last 60 days of daily closing prices for a given stock ticker.
    Returns a list of dicts: [{'date': ..., 'close': ...}, ...]
    """
    try:
        stock = yf.Ticker(ticker)
        hist = stock.history(period="60d", interval="1d")
        if hist.empty:
            logging.warning(f"No price data found for ticker: {ticker}")
            return []
        # Return list of dicts with date and close price
        return [
            {"date": str(date.date()), "close": float(close)}
            for date, close in hist['Close'].items()
        ]
    except Exception as e:
        logging.error(f"Error fetching stock data for {ticker}: {e}")
        return []

def fetch_news(ticker, api_key=None):
    """
    Fetches the latest news headlines for a given stock ticker.
    Returns a list of headlines.
    """
    if api_key is None:
        api_key = os.getenv("NEWSAPI_KEY")
    if not api_key:
        logging.error("News API key is not provided.")
        return []
    url = f"https://newsapi.org/v2/everything?q={ticker}&apiKey={api_key}&language=en"
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        articles = response.json().get('articles', [])
        headlines = [a.get('title', '') for a in articles[:5] if 'title' in a]
        return headlines
    except Exception as e:
        logging.error(f"Error fetching news for {ticker}: {e}")
        return []

# Example usage:
# print(fetch_stock_data("AAPL"))
# print(fetch_news("AAPL", api_key="YOUR_NEWSAPI_KEY"))
