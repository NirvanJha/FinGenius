from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import yfinance as yf
from dotenv import load_dotenv
from fetch import fetch_news
import eventlet

eventlet.monkey_patch()
load_dotenv()

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

@app.route("/")
def home():
    return jsonify({"message": "Backend is running!"})

@app.route("/api/yahoo-price")
def yahoo_price():
    symbol = request.args.get("symbol")
    if not symbol:
        return jsonify({"error": "Symbol is required"}), 400

    try:
        stock = yf.Ticker(symbol)
        price = stock.info.get("currentPrice")

        if not price:
            hist = stock.history(period="1d")
            if not hist.empty:
                price = hist["Close"].iloc[-1]
            else:
                return jsonify({"error": "No historical data"}), 404

        return jsonify({"symbol": symbol, "price": round(float(price), 2)})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/news/<symbol>")
def news(symbol):
    try:
        headlines = fetch_news(symbol)
        return jsonify({"symbol": symbol, "headlines": headlines})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ✅ Socket.IO Handlers
@socketio.on("connect")
def on_connect():
    print("✅ Client connected")
    emit("server_message", {"msg": "Welcome to FinGenius Realtime!"})

@socketio.on("disconnect")
def on_disconnect():
    print("🔌 Client disconnected")


@app.route("/api/ml-insights")
def ml_insights():
    uid = request.args.get("uid")
    if not uid:
        return jsonify({"error": "UID is required"}), 400

    # TODO: Replace with actual ML logic
    dummy_response = {
        "recommendations": ["AAPL", "TSLA", "RELIANCE.BSE"],
        "predictions": [
            {"symbol": "AAPL", "rating": "Buy", "score": 0.91},
            {"symbol": "TSLA", "rating": "Hold", "score": 0.73},
            {"symbol": "RELIANCE.BSE", "rating": "Strong Buy", "score": 0.96}
        ]
    }

    return jsonify(dummy_response)


# Optional: emit stock updates manually or via a background job

if __name__ == "__main__":
    socketio.run(app, debug=True, port=5000)
