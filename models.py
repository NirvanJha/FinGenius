import numpy as np
from sklearn.linear_model import LinearRegression
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from typing import List, Tuple, Optional, Union, Dict

# --- Price Prediction Function ---
def predict_price(data: List[float]) -> Optional[Tuple[float, float]]:
    """
    Linear regression के ज़रिए अगले दिन का stock price predict करता है।
    Returns: (predicted_price, r2_score) या None अगर data पर्याप्त नहीं है।
    """
    if not isinstance(data, (list, np.ndarray)):
        raise ValueError("Input data must be a list or numpy array of numbers.")
    # NaN/infinite/non-numeric values को हटाएँ
    clean_data = [x for x in data if isinstance(x, (int, float)) and np.isfinite(x)]
    if len(clean_data) < 7:
        return None

    X = np.arange(len(clean_data)).reshape(-1, 1)
    y = np.array(clean_data)
    model = LinearRegression().fit(X, y)
    next_day = np.array([[len(clean_data)]])
    prediction = model.predict(next_day)
    r2 = model.score(X, y)
    return round(float(prediction), 2), round(r2, 3)

# --- Sentiment Analysis Function ---
# VADER analyzer को re-use करने के लिए global instance
_analyzer_instance = None

def analyze_sentiment(text: str, full_scores: bool = False) -> Union[float, Dict[str, float]]:
    """
    VADER से sentiment analysis करता है।
    Returns: compound score (float) या full score dictionary।
    """
    global _analyzer_instance
    if _analyzer_instance is None:
        _analyzer_instance = SentimentIntensityAnalyzer()
    if not isinstance(text, str):
        raise ValueError("Input text must be a string.")

    score = _analyzer_instance.polarity_scores(text)
    if full_scores:
        return score
    return round(score['compound'], 3)

# --- Example Usage ---
if __name__ == "__main__":
    # Price Prediction Example
    prices = [100, 102, 101, 105, 107, 110, 115, 117, 120]
    result = predict_price(prices)
    if result:
        predicted, r2 = result
        print(f"Next day price prediction: {predicted} (R²: {r2})")
    else:
        print("Insufficient or invalid data for prediction.")

    # Sentiment Analysis Example
    news_text = "The company's profits are soaring and investors are excited!"
    sentiment = analyze_sentiment(news_text)
    print(f"Sentiment score: {sentiment}")
