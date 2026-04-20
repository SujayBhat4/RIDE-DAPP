import { useCallback, useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import WalletCard from "../components/WalletCard";
import RiderCard from "../components/RiderCard";
import DriverCard from "../components/DriverCard";
import RideStatusCard from "../components/RideStatusCard";
import contractAddressFile from "../src/contract-address.json";
import abi from "../src/RideSharingABI.json";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

function Home() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [rides, setRides] = useState([]);
  const [fareEth, setFareEth] = useState("0.01");
  const [txStatus, setTxStatus] = useState("Idle");
  const [isProcessing, setIsProcessing] = useState(false);

  const contractAddress = contractAddressFile.RideSharing;

  // Convert raw tuple-like values from Solidity into UI-friendly objects.
  const normalizeRide = (ride) => ({
    rideId: Number(ride.rideId),
    rider: ride.rider,
    driver: ride.driver,
    fareEth: ethers.formatEther(ride.fare),
    status: Number(ride.status)
  });

  const availableRides = useMemo(() => {
    const lower = account ? account.toLowerCase() : "";
    return rides.filter(
      (ride) =>
        ride.status === 0 &&
        ride.driver === ZERO_ADDRESS &&
        (!lower || ride.rider.toLowerCase() !== lower)
    );
  }, [rides, account]);

  const myRides = useMemo(() => {
    if (!account) {
      return [];
    }

    const lower = account.toLowerCase();
    return rides.filter(
      (ride) => ride.rider.toLowerCase() === lower || (ride.driver && ride.driver.toLowerCase() === lower)
    );
  }, [rides, account]);

  const txTone = useMemo(() => {
    const status = txStatus.toLowerCase();

    if (status.includes("success")) {
      return "success";
    }

    if (status.includes("failed") || status.includes("revert") || status.includes("rejected")) {
      return "error";
    }

    if (isProcessing) {
      return "pending";
    }

    return "idle";
  }, [txStatus, isProcessing]);

  async function connectWallet() {
    if (!window.ethereum) {
      setTxStatus("MetaMask not detected. Please install MetaMask.");
      return;
    }

    if (!contractAddress) {
      setTxStatus("Deploy contract first. Missing contract address in frontend/src/contract-address.json");
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const rideContract = new ethers.Contract(contractAddress, abi, signer);

      setAccount(accounts[0]);
      setContract(rideContract);
      setTxStatus("Wallet connected.");
      await fetchRides(rideContract);
    } catch (error) {
      setTxStatus(error.shortMessage || error.message || "Failed to connect wallet.");
    }
  }

  const fetchRides = useCallback(async (contractInstance = contract) => {
    if (!contractInstance) {
      return;
    }

    try {
      const allRides = await contractInstance.getAllRides();
      setRides(allRides.map(normalizeRide));
    } catch (error) {
      setTxStatus(error.shortMessage || error.message || "Failed to fetch rides.");
    }
  }, [contract]);

  async function runTransaction(label, callback) {
    if (!contract) {
      setTxStatus("Connect wallet first.");
      return;
    }

    try {
      setIsProcessing(true);
      setTxStatus(`${label}: waiting for wallet confirmation...`);
      const tx = await callback();
      setTxStatus(`${label}: transaction submitted (${tx.hash.slice(0, 10)}...)`);
      await tx.wait();
      setTxStatus(`${label}: success.`);
      await fetchRides();
    } catch (error) {
      setTxStatus(error.shortMessage || error.message || `${label} failed.`);
    } finally {
      setIsProcessing(false);
    }
  }

  function requestRide() {
    if (!fareEth || Number(fareEth) <= 0) {
      setTxStatus("Enter a valid fare amount.");
      return;
    }

    const fareWei = ethers.parseEther(fareEth);
    runTransaction("Request ride", () => contract.requestRide({ value: fareWei }));
  }

  function acceptRide(rideId) {
    runTransaction("Accept ride", () => contract.acceptRide(rideId));
  }

  function completeRide(rideId) {
    runTransaction("Complete ride", () => contract.completeRide(rideId));
  }

  function cancelRide(rideId) {
    runTransaction("Cancel ride", () => contract.cancelRide(rideId));
  }

  useEffect(() => {
    if (!window.ethereum) {
      return undefined;
    }

    const handleAccountsChanged = async (accounts) => {
      if (accounts.length === 0) {
        setAccount("");
        setContract(null);
        setRides([]);
        setTxStatus("Wallet disconnected.");
      } else {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          const rideContract = new ethers.Contract(contractAddress, abi, signer);

          setAccount(accounts[0]);
          setContract(rideContract);
          setTxStatus("Account switched.");
          await fetchRides(rideContract);
        } catch (error) {
          setTxStatus(error.shortMessage || error.message || "Failed to switch account.");
        }
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [contractAddress]);

  useEffect(() => {
    if (!contract) {
      return undefined;
    }

    fetchRides(contract);

    const intervalId = setInterval(() => {
      fetchRides(contract);
    }, 3000);

    return () => {
      clearInterval(intervalId);
    };
  }, [contract, fetchRides]);

  return (
    <main className="page-shell">
      <header className="hero">
        <p className="badge">Decentralized Mobility</p>
        <h1>RideChain</h1>
        <p>Rapido-inspired Web3 ride-sharing. Request, accept, complete, and settle rides on-chain.</p>
      </header>

      <section className="grid-layout">
        <WalletCard account={account} onConnect={connectWallet} />
        <RiderCard
          fareEth={fareEth}
          setFareEth={setFareEth}
          onRequestRide={requestRide}
          disabled={!account || isProcessing}
        />
        <DriverCard rides={availableRides} onAcceptRide={acceptRide} disabled={!account || isProcessing} />
        <RideStatusCard
          rides={myRides}
          account={account}
          onCompleteRide={completeRide}
          onCancelRide={cancelRide}
          disabled={!account || isProcessing}
        />
      </section>

      <footer className={`status-bar status-${txTone}`}>
        <strong>Transaction Status:</strong>
        {isProcessing && <span className="spinner" aria-hidden="true" />}
        <span className="status-text">{txStatus}</span>
      </footer>
    </main>
  );
}

export default Home;
