import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import './App.css';

// Contract configuration
const CONTRACT_ADDRESS = '0x44E3f83Cd2B1EbC6F1Fb62E3192Fd8aa5Da2279D';
const CONTRACT_ABI = [
  {
    "inputs": [],
    "name": "fund",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [],
    "name": "withdraw",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "addressToAmountFunded",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "funders",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

function App() {
  // State management
  const [account, setAccount] = useState('');
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [fundAmount, setFundAmount] = useState('');
  const [contractBalance, setContractBalance] = useState('0');
  const [userContribution, setUserContribution] = useState('0');
  const [owner, setOwner] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);

  // Check if MetaMask is installed
  const isMetaMaskInstalled = () => {
    return typeof window.ethereum !== 'undefined';
  };

  // Show notification
  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 5000);
  };

  // Connect to MetaMask
  const connectWallet = async () => {
    if (!isMetaMaskInstalled()) {
      showNotification('error', 'Please install MetaMask to use this dApp!');
      return;
    }

    try {
      setLoading(true);
      setLoadingMessage('Connecting to MetaMask...');

      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      const providerInstance = new ethers.BrowserProvider(window.ethereum);
      const signerInstance = await providerInstance.getSigner();
      const contractInstance = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signerInstance
      );

      setAccount(accounts[0]);
      setProvider(providerInstance);
      setSigner(signerInstance);
      setContract(contractInstance);

      // Check network
      const network = await providerInstance.getNetwork();
      const isSepoliaChainId = network.chainId === 11155111n;
      setIsCorrectNetwork(isSepoliaChainId);

      if (!isSepoliaChainId) {
        showNotification('error', 'Please switch to Sepolia testnet!');
      } else {
        showNotification('success', 'Wallet connected successfully!');
      }

      setLoading(false);
      setLoadingMessage('');
    } catch (error) {
      console.error('Error connecting wallet:', error);
      showNotification('error', 'Failed to connect wallet. Please try again.');
      setLoading(false);
      setLoadingMessage('');
    }
  };

  // Switch to Sepolia network
  const switchToSepolia = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }], // Sepolia chainId in hex
      });
      setIsCorrectNetwork(true);
      showNotification('success', 'Switched to Sepolia testnet!');
    } catch (error) {
      console.error('Error switching network:', error);
      showNotification('error', 'Failed to switch network. Please switch manually in MetaMask.');
    }
  };

  // Load contract data
  const loadContractData = async () => {
    if (!contract || !account) return;

    try {
      // Get contract balance
      const balance = await provider.getBalance(CONTRACT_ADDRESS);
      setContractBalance(ethers.formatEther(balance));

      // Get user contribution
      const contribution = await contract.addressToAmountFunded(account);
      setUserContribution(ethers.formatEther(contribution));

      // Get owner
      const ownerAddress = await contract.owner();
      setOwner(ownerAddress);
    } catch (error) {
      console.error('Error loading contract data:', error);
    }
  };

  // Fund the contract
  const fundContract = async () => {
    if (!contract || !fundAmount) {
      showNotification('error', 'Please enter an amount to fund!');
      return;
    }

    if (!isCorrectNetwork) {
      showNotification('error', 'Please switch to Sepolia testnet first!');
      return;
    }

    try {
      const amountInEth = parseFloat(fundAmount);
      if (amountInEth <= 0) {
        showNotification('error', 'Please enter a valid amount!');
        return;
      }

      setLoading(true);
      setLoadingMessage('Sending transaction...');

      const tx = await contract.fund({
        value: ethers.parseEther(fundAmount)
      });

      setLoadingMessage('Waiting for confirmation...');
      await tx.wait();

      showNotification('success', `Successfully funded ${fundAmount} ETH! 🎉`);
      setFundAmount('');
      await loadContractData();
      
      setLoading(false);
      setLoadingMessage('');
    } catch (error) {
      console.error('Error funding contract:', error);
      
      let errorMessage = 'Transaction failed. Please try again.';
      if (error.message.includes('insufficient funds')) {
        errorMessage = 'Insufficient funds in your wallet!';
      } else if (error.message.includes('user rejected')) {
        errorMessage = 'Transaction rejected by user.';
      } else if (error.message.includes('not enough ETH')) {
        errorMessage = 'Minimum funding amount is 5 USD worth of ETH!';
      }
      
      showNotification('error', errorMessage);
      setLoading(false);
      setLoadingMessage('');
    }
  };

  // Withdraw funds (owner only)
  const withdrawFunds = async () => {
    if (!contract) return;

    if (!isCorrectNetwork) {
      showNotification('error', 'Please switch to Sepolia testnet first!');
      return;
    }

    if (account.toLowerCase() !== owner.toLowerCase()) {
      showNotification('error', 'Only the contract owner can withdraw!');
      return;
    }

    try {
      setLoading(true);
      setLoadingMessage('Processing withdrawal...');

      const tx = await contract.withdraw();
      
      setLoadingMessage('Waiting for confirmation...');
      await tx.wait();

      showNotification('success', 'Withdrawal successful! 💰');
      await loadContractData();
      
      setLoading(false);
      setLoadingMessage('');
    } catch (error) {
      console.error('Error withdrawing funds:', error);
      
      let errorMessage = 'Withdrawal failed. Please try again.';
      if (error.message.includes('not the owner')) {
        errorMessage = 'You are not the contract owner!';
      } else if (error.message.includes('user rejected')) {
        errorMessage = 'Transaction rejected by user.';
      }
      
      showNotification('error', errorMessage);
      setLoading(false);
      setLoadingMessage('');
    }
  };

  // Format address for display
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Load data on mount and account change
  useEffect(() => {
    if (contract && account) {
      loadContractData();
    }
  }, [contract, account]);

  // Listen for account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          connectWallet();
        } else {
          setAccount('');
          setContract(null);
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  const isOwner = account && owner && account.toLowerCase() === owner.toLowerCase();

  return (
    <div className="app">
      {/* Loading Overlay */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="loading-spinner"></div>
            <h3>{loadingMessage}</h3>
            <p className="text-muted">Please wait...</p>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification.show && (
        <div className={`alert alert-${notification.type}`} style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 1001,
          maxWidth: '400px',
          animation: 'slideIn 0.3s ease'
        }}>
          {notification.message}
        </div>
      )}

      <div className="container">
        {/* Navigation */}
        <nav className="nav fade-in">
          <div className="logo">
            <span className="logo-icon">💰</span>
            <span>FundMe</span>
          </div>
          
          <div className="wallet-section">
            {!account ? (
              <button className="btn btn-primary" onClick={connectWallet}>
                Connect Wallet
              </button>
            ) : (
              <>
                {!isCorrectNetwork && (
                  <button className="btn btn-outline" onClick={switchToSepolia}>
                    Switch to Sepolia
                  </button>
                )}
                <div className="wallet-info">
                  <div className="status-dot"></div>
                  <span className="wallet-address">{formatAddress(account)}</span>
                </div>
              </>
            )}
          </div>
        </nav>

        {/* Hero Section */}
        <section className="hero fade-in">
          <h1>Fund Your Dreams</h1>
          <p>A decentralized crowdfunding platform built on Ethereum. Support projects or create your own funding campaign.</p>
          
          {!isMetaMaskInstalled() && (
            <div className="alert alert-error" style={{ maxWidth: '600px', margin: '0 auto' }}>
              MetaMask not detected! Please install MetaMask to use this dApp.
            </div>
          )}
        </section>

        {account && isCorrectNetwork ? (
          <>
            {/* Stats Section */}
            <section className="stats-grid fade-in">
              <div className="glass-card stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-value">{parseFloat(contractBalance).toFixed(4)}</div>
                <div className="stat-label">Total ETH Funded</div>
              </div>
              
              <div className="glass-card stat-card">
                <div className="stat-icon">💎</div>
                <div className="stat-value">{parseFloat(userContribution).toFixed(4)}</div>
                <div className="stat-label">Your Contribution</div>
              </div>
              
              <div className="glass-card stat-card">
                <div className="stat-icon">{isOwner ? '👑' : '🤝'}</div>
                <div className="stat-value">{isOwner ? 'Owner' : 'Funder'}</div>
                <div className="stat-label">Your Role</div>
              </div>
            </section>

            {/* Owner Badge */}
            {isOwner && (
              <div className="owner-badge-wrapper slide-in">
                <div className="badge badge-primary">
                  👑 You are the contract owner
                </div>
              </div>
            )}

            {/* Main Content */}
            <div className="main-content">
              {/* Fund Section */}
              <section className="action-section glass-card fade-in">
                <h2>💰 Fund the Project</h2>
                <p className="text-muted">Contribute ETH to support this project. Minimum: 5 USD worth of ETH</p>
                
                <div className="action-form">
                  <div className="input-group">
                    <label className="input-label">Amount (ETH)</label>
                    <div className="input-with-button">
                      <input
                        type="number"
                        className="input"
                        placeholder="0.01"
                        value={fundAmount}
                        onChange={(e) => setFundAmount(e.target.value)}
                        step="0.001"
                        min="0"
                      />
                      <button 
                        className="btn btn-success" 
                        onClick={fundContract}
                        disabled={!fundAmount || loading}
                      >
                        {loading ? <span className="spinner"></span> : '🚀 Fund Now'}
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Withdraw Section (Owner Only) */}
              {isOwner && (
                <section className="action-section glass-card slide-in">
                  <h2>💸 Withdraw Funds</h2>
                  <p className="text-muted">As the contract owner, you can withdraw all funded ETH</p>
                  
                  <div className="info-box">
                    <p>
                      <strong>Available Balance:</strong> {parseFloat(contractBalance).toFixed(4)} ETH
                    </p>
                  </div>

                  <button 
                    className="btn btn-primary" 
                    onClick={withdrawFunds}
                    disabled={loading || parseFloat(contractBalance) === 0}
                    style={{ width: '100%' }}
                  >
                    {loading ? <span className="spinner"></span> : '💰 Withdraw All Funds'}
                  </button>
                </section>
              )}

              {/* Contract Info */}
              <section className="glass-card fade-in">
                <h3>📋 Contract Information</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                  <div>
                    <span className="text-muted">Contract Address:</span>
                    <p style={{ fontFamily: 'monospace', fontSize: '0.9rem', wordBreak: 'break-all' }}>
                      {CONTRACT_ADDRESS}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted">Owner Address:</span>
                    <p style={{ fontFamily: 'monospace', fontSize: '0.9rem', wordBreak: 'break-all' }}>
                      {owner}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted">Network:</span>
                    <p>Sepolia Testnet</p>
                  </div>
                </div>
              </section>
            </div>
          </>
        ) : account && !isCorrectNetwork ? (
          <div className="glass-card text-center" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2>⚠️ Wrong Network</h2>
            <p>Please switch to Sepolia testnet to use this dApp</p>
            <button className="btn btn-primary" onClick={switchToSepolia}>
              Switch to Sepolia
            </button>
          </div>
        ) : (
          <div className="glass-card text-center" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2>🔗 Connect Your Wallet</h2>
            <p>Connect your MetaMask wallet to start funding or managing the campaign</p>
            <button className="btn btn-primary" onClick={connectWallet}>
              Connect Wallet
            </button>
          </div>
        )}

        {/* Footer */}
        <footer className="footer">
          <p>Built with ❤️ on Ethereum • Powered by Web3</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
