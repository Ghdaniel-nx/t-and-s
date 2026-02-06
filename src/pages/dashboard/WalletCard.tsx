import React from 'react';

const WalletCard = ({ wallet, virtualAccount }) => {
    return (
        <div className="wallet-card">
            <h3>Wallet</h3>
            <p>Balance: ₦{wallet.balance.toFixed(2)}</p>
            <h4>Fund Wallet</h4>
            <p>Transfer to the account below. Your wallet will be credited automatically.</p>
            <p>Account Number: {virtualAccount.account_number}</p>
            <p>Bank Name: {virtualAccount.bank_name}</p>
        </div>
    );
};

export default WalletCard;