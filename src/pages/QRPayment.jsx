import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FaQrcode, FaCheckCircle } from "react-icons/fa";
import { QRCodeSVG } from "qrcode.react";
import './PaymentGateway.css';

const QRPayment = () => {
  const location = useLocation();
  const price = location.state?.price || 0;
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [qrKey, setQrKey] = useState(0); // Key to force QR code re-render
  const upiLink = `upi://pay?pa=aditya2750@ibl&pn=DTC%20Transport&am=${price}&cu=INR&tn=Ticket%20Payment`;

  // Force QR code update when price changes
  useEffect(() => {
    console.log('Received price from navigation:', price);
    console.log('Generated UPI link:', upiLink);
    setQrKey(prev => prev + 1); // Update key to force re-render
  }, [price]);

  const handlePayment = () => {
    console.log("Processing QR payment...");
    setPaymentConfirmed(true);
  };

  return (
    <div className="payment-container">
      <div className="payment-header">
        <h1 className="payment-title">QR Code Payment</h1>
        <p className="payment-subtitle">Scan the QR code to complete payment</p>
        <p className="payment-amount">Amount: ₹{price}</p>
      </div>

      <div className="payment-form">
        {!paymentConfirmed ? (
          <>
            <div className="qr-code-container">
              <QRCodeSVG 
                key={qrKey} // Force re-render when key changes
                value={upiLink}
                size={200}
                bgColor="#ffffff"
                fgColor="#000000"
                level="H"
              />
            </div>

            <div className="payment-instructions">
              <p>1. Open your UPI app</p>
              <p>2. Scan the QR code</p>
              <p>3. Confirm payment of ₹{price}</p>
            </div>

            <button 
              className="payment-submit-btn"
              onClick={handlePayment}
            >
              I've Paid
            </button>
          </>
        ) : (
          <div className="payment-success">
            <FaCheckCircle size={60} color="#27ae60" />
            <h2>Payment Successful!</h2>
            <p>Your payment of ₹{price} has been confirmed</p>
          </div>
        )}

        <div className="security-note">
          <span className="secure-icon">🔒</span> Your payment is secure and encrypted
        </div>
      </div>
    </div>
  );
};

export default QRPayment;
