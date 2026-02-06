import React, { useEffect, useState } from 'react';
import WalletCard from './WalletCard';
import axios from 'axios';

const Dashboard = () => {
    const [wallet, setWallet] = useState(null);
    const [virtualAccount, setVirtualAccount] = useState(null);

    useEffect(() => {
        const fetchWalletData = async () => {
            const walletResponse = await axios.get('/api/wallet');
            const virtualAccountResponse = await axios.get('/api/virtual-account');

            setWallet(walletResponse.data);
            setVirtualAccount(virtualAccountResponse.data);
        };

        fetchWalletData();
    }, []);

    if (!wallet || !virtualAccount) {
        return <p>Loading...</p>;
    }

    return (
        <div className="dashboard">
            <WalletCard wallet={wallet} virtualAccount={virtualAccount} />
        </div>
    );
};

export default Dashboard;