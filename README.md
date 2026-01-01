# 💰 FundMe DApp - Decentralized Crowdfunding

A beautiful, modern decentralized crowdfunding platform built with React and Ethereum smart contracts. This dApp allows users to fund projects and contract owners to withdraw funds.

## ✨ Features

- 🔗 **MetaMask Integration** - Seamless wallet connection
- 💎 **Modern UI/UX** - Glassmorphism design with smooth animations
- 📊 **Real-time Stats** - Live contract balance and user contributions
- 🔐 **Owner Controls** - Withdraw functionality for contract owner
- 🌐 **Network Detection** - Automatic Sepolia testnet detection
- 📱 **Responsive Design** - Works perfectly on all devices
- ⚡ **Fast & Efficient** - Built with Vite and React

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [MetaMask](https://metamask.io/) browser extension
- Sepolia testnet ETH (get from [Sepolia Faucet](https://sepoliafaucet.com/))

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd "c:\Users\aryan\Desktop\WEB3 PROJECTS\FUNDME(V1)"
   ```

2. **Install dependencies** (already done)
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Navigate to `http://localhost:5173`
   - Click "Connect Wallet" to connect your MetaMask
   - Make sure you're on Sepolia testnet

## 🎯 How to Use

### For Funders

1. **Connect Wallet**
   - Click "Connect Wallet" button
   - Approve the connection in MetaMask
   - Ensure you're on Sepolia testnet

2. **Fund the Project**
   - Enter the amount of ETH you want to contribute (minimum 5 USD worth)
   - Click "Fund Now"
   - Confirm the transaction in MetaMask
   - Wait for confirmation

3. **View Your Stats**
   - See total contract balance
   - Check your personal contribution
   - View your role (Funder/Owner)

### For Contract Owner

As the contract owner, you have additional privileges:

1. **View Owner Badge**
   - You'll see a crown badge indicating you're the owner

2. **Withdraw Funds**
   - Scroll to the "Withdraw Funds" section
   - Click "Withdraw All Funds"
   - Confirm the transaction in MetaMask
   - All funds will be transferred to your wallet

## 📋 Contract Details

- **Contract Address**: `0x44E3f83Cd2B1EbC6F1Fb62E3192Fd8aa5Da2279D`
- **Network**: Sepolia Testnet
- **Chain ID**: 11155111

### Contract Functions

- `fund()` - Payable function to contribute ETH
- `withdraw()` - Owner-only function to withdraw all funds
- `addressToAmountFunded(address)` - View function to check contribution amount
- `funders(uint256)` - View function to get funder addresses
- `owner()` - View function to get contract owner address

## 🛠️ Technology Stack

- **Frontend**: React 18 with Vite
- **Web3 Library**: ethers.js v6
- **Styling**: Custom CSS with modern design system
- **Smart Contract**: Solidity ^0.8.19
- **Network**: Ethereum Sepolia Testnet

## 🎨 Design Features

- **Glassmorphism** - Modern frosted glass effect
- **Gradient Animations** - Smooth color transitions
- **Micro-interactions** - Hover effects and button animations
- **Responsive Layout** - Mobile-first design approach
- **Dark Theme** - Easy on the eyes
- **Premium Typography** - Inter font family

## 📱 Screenshots

The app features:
- Clean navigation with wallet connection status
- Real-time statistics dashboard
- User-friendly funding interface
- Owner-specific withdrawal controls
- Beautiful notifications and loading states

## 🔧 Build for Production

To create a production build:

```bash
npm run build
```

The optimized files will be in the `dist` folder.

## 🤝 Contributing

This is a personal project, but feel free to fork and modify!

## 📝 License

MIT License - Feel free to use this code for your own projects!

## 🌟 Acknowledgments

- Built with ❤️ using React and Ethereum
- Inspired by modern Web3 design principles
- Powered by MetaMask and ethers.js

---

**Note**: This is a testnet deployment. Always ensure you're using Sepolia testnet ETH, which has no real-world value. Never send real ETH to testnet contracts!
