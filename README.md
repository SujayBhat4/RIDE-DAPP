# RideChain DApp (Solidity + React + Hardhat)

A complete decentralized mini ride-sharing app where:
- Rider requests a ride by locking ETH in the contract.
- Driver accepts the ride.
- Ride completion releases ETH to driver.
- Ride cancellation refunds the rider.

## Folder Structure

```text
ride-dapp/
  contracts/
  scripts/
  test/
  frontend/
    src/
    components/
    pages/
```

## Smart Contract

Main contract: `contracts/RideSharing.sol`

Core features:
- `Ride` struct with `rideId`, rider, driver, fare, status.
- Enum statuses: `Requested`, `Accepted`, `Completed`, `Cancelled`.
- Functions:
  - `requestRide()` payable
  - `acceptRide(uint256 rideId)`
  - `completeRide(uint256 rideId)`
  - `cancelRide(uint256 rideId)`
- Validations with `require()`
- Prevents double acceptance and unauthorized calls.

## How to Run (Step-by-Step)

### 1) Install backend dependencies

```bash
cd ride-dapp
npm install
```

### 2) Compile contracts

```bash
npm run compile
```

### 3) Run tests

```bash
npm test
```

### 4) Start local Hardhat node (Terminal 1)

```bash
npm run node
```

### 5) Deploy contract to localhost (Terminal 2)

```bash
npm run deploy:local
```

This deployment script also updates:
- `frontend/src/RideSharingABI.json`
- `frontend/src/contract-address.json`

### 6) Install frontend dependencies

```bash
cd frontend
npm install
```

### 7) Start frontend

```bash
npm run dev
```

Open: `http://localhost:5173`

## MetaMask Setup

- Add Hardhat network:
  - RPC URL: `http://127.0.0.1:8545`
  - Chain ID: `31337`
  - Currency Symbol: `ETH`
- Import one of the private keys shown in Hardhat node logs.

## Ride Flow to Test

1. Connect wallet.
2. Rider enters fare and requests ride.
3. Driver accepts available ride.
4. Rider or driver completes ride.
5. Funds transfer to driver automatically.

## Notes

- If frontend shows missing contract address, redeploy using:
  - `npm run deploy:local`
- Keep Hardhat node running while using the DApp.
