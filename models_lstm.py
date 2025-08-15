import numpy as np
import logging

try:
    import yfinance as yf
except ImportError:
    raise ImportError("yfinance is not installed. Please install it with 'pip install yfinance'.")

try:
    import tensorflow as tf
except ImportError:
    raise ImportError("tensorflow is not installed. Please install it with 'pip install tensorflow'.")

from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.callbacks import EarlyStopping

logging.basicConfig(level=logging.INFO)

def fetch_lstm_data(ticker: str, lookback: int = 60):
    """
    Fetch and preprocess stock data for LSTM model.
    Returns: X, y, scaler, raw_close_data or (None, None, None, None) on failure.
    """
    try:
        df = yf.download(ticker, period="180d", interval="1d", progress=False)
        if df.empty or 'Close' not in df.columns:
            logging.error(f"No data found for ticker: {ticker}")
            return None, None, None, None
        close_data = df['Close'].values.reshape(-1, 1)
        scaler = MinMaxScaler()
        scaled_data = scaler.fit_transform(close_data)

        X, y = [], []
        for i in range(lookback, len(scaled_data)):
            X.append(scaled_data[i - lookback:i, 0])
            y.append(scaled_data[i, 0])
        X = np.array(X)
        y = np.array(y)
        if X.size == 0 or y.size == 0:
            logging.error("Not enough data after lookback window.")
            return None, None, None, None
        return X.reshape(X.shape[0], X.shape[1], 1), y, scaler, close_data
    except Exception as e:
        logging.error(f"Error fetching data for {ticker}: {e}")
        return None, None, None, None

def build_lstm_model(input_shape: tuple) -> tf.keras.Model:
    """
    Build and compile an LSTM model.
    """
    model = tf.keras.models.Sequential([
        tf.keras.layers.LSTM(50, return_sequences=True, input_shape=input_shape),
        tf.keras.layers.LSTM(50),
        tf.keras.layers.Dense(1)
    ])
    model.compile(optimizer='adam', loss='mean_squared_error')
    return model

def predict_lstm_price(
    ticker: str,
    lookback: int = 60,
    epochs: int = 20,
    batch_size: int = 16,
    model_path: str = None
) -> float:
    """
    Predict next day stock price using LSTM model.
    Args:
        ticker (str): Stock ticker symbol.
        lookback (int): Number of days to look back for input sequence.
        epochs (int): Number of training epochs.
        batch_size (int): Training batch size.
        model_path (str): Optional path to save/load the model.
    Returns:
        float: Predicted next day price rounded to 2 decimals, or None if error.
    """
    X, y, scaler, raw_data = fetch_lstm_data(ticker, lookback)
    if X is None or y is None:
        logging.error("Failed to fetch or preprocess data.")
        return None

    model = None
    if model_path:
        try:
            model = tf.keras.models.load_model(model_path)
            logging.info(f"Loaded model from {model_path}")
        except Exception as e:
            logging.warning(f"Could not load model from {model_path}, training new model. Error: {e}")

    if model is None:
        model = build_lstm_model((X.shape[1], 1))
        early_stop = EarlyStopping(monitor='loss', patience=5, restore_best_weights=True)
        model.fit(X, y, epochs=epochs, batch_size=batch_size, verbose=1, callbacks=[early_stop])
        if model_path:
            model.save(model_path)
            logging.info(f"Saved model to {model_path}")

    last_sequence = X[-1].reshape(1, X.shape[1], 1)
    pred_scaled = model.predict(last_sequence)
    pred_price = scaler.inverse_transform(pred_scaled)

    return round(float(pred_price[0][0]), 2)

# Example usage
if __name__ == '__main__':
    ticker = 'AAPL'
    prediction = predict_lstm_price(ticker, epochs=10, batch_size=32, model_path='lstm_model_aapl.h5')
    if prediction:
        print(f"Predicted next day price for {ticker}: {prediction}")
    else:
        print("Prediction failed.")
