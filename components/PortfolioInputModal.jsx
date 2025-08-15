import React, { useState, useRef } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addToPortfolio } from "@/firebase";
import { FaPlus, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

const PortfolioInputModal = ({ symbol }) => {
  const [buyPrice, setBuyPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [open, setOpen] = useState(false);
  const priceInputRef = useRef(null);

  // Focus the first input when modal opens
  React.useEffect(() => {
    if (open && priceInputRef.current) {
      priceInputRef.current.focus();
    }
  }, [open]);

  const isValid =
    symbol &&
    buyPrice &&
    quantity &&
    parseFloat(buyPrice) > 0 &&
    Number.isFinite(Number(buyPrice)) &&
    parseInt(quantity) > 0 &&
    Number.isFinite(Number(quantity));

  const handleAdd = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!isValid) {
      setErrorMsg("Please enter a valid buy price and quantity.");
      return;
    }
    setLoading(true);
    try {
      await addToPortfolio(symbol, parseFloat(buyPrice), parseInt(quantity));
      setBuyPrice("");
      setQuantity("");
      setSuccessMsg(`${symbol} added to your portfolio!`);
      setTimeout(() => {
        setSuccessMsg("");
        setOpen(false); // Auto-close modal on success
      }, 1500);
    } catch (error) {
      console.error("Error adding to portfolio:", error);
      setErrorMsg("Failed to add stock. Please try again.");
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="text-sm text-blue-600 hover:underline flex items-center gap-2"
          aria-label={`Add ${symbol} to portfolio`}
        >
          <FaPlus /> Add to Portfolio
        </Button>
      </DialogTrigger>
      <DialogContent
        className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-gray-700 max-w-sm w-full animate-fade-in"
        aria-modal="true"
        aria-labelledby="add-to-portfolio-title"
      >
        <h3
          id="add-to-portfolio-title"
          className="text-xl font-bold mb-4 text-blue-300"
        >
          Add <span className="text-white">{symbol}</span> to Portfolio
        </h3>
        <form className="grid gap-4" onSubmit={handleAdd} autoComplete="off">
          <label htmlFor="buyPrice" className="sr-only">
            Buy Price
          </label>
          <Input
            ref={priceInputRef}
            id="buyPrice"
            type="number"
            placeholder="Buy Price (e.g., 1500)"
            value={buyPrice}
            min={0}
            step="any"
            inputMode="decimal"
            autoFocus
            onChange={(e) => setBuyPrice(e.target.value)}
            className="bg-gray-800/80 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 text-white"
            required
            aria-label="Buy Price"
          />
          <label htmlFor="quantity" className="sr-only">
            Quantity
          </label>
          <Input
            id="quantity"
            type="number"
            placeholder="Quantity (e.g., 10)"
            value={quantity}
            min={1}
            step="1"
            inputMode="numeric"
            onChange={(e) => setQuantity(e.target.value)}
            className="bg-gray-800/80 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 text-white"
            required
            aria-label="Quantity"
          />
          <Button
            type="submit"
            disabled={loading || !isValid}
            className={`w-full mt-2 ${loading || !isValid ? "opacity-60 cursor-not-allowed" : ""}`}
            aria-busy={loading}
          >
            {loading ? "Adding..." : <><FaPlus className="mr-2" /> Add Holding</>}
          </Button>
          {successMsg && (
            <div className="flex items-center gap-2 text-green-400 bg-green-900/30 rounded p-2 mt-2 text-sm animate-fade-in" role="status">
              <FaCheckCircle /> {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="flex items-center gap-2 text-red-400 bg-red-900/30 rounded p-2 mt-2 text-sm animate-fade-in" role="alert">
              <FaExclamationCircle /> {errorMsg}
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PortfolioInputModal;
