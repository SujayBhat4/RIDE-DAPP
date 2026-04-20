function WalletCard({ account, onConnect }) {
  const shorten = (address) => `${address.slice(0, 6)}...${address.slice(-4)}`;

  return (
    <section className="card wallet-card">
      <h2>Wallet</h2>
      <div className="wallet-state" key={account ? "connected" : "disconnected"}>
        {account ? (
          <p className="address-pill">Connected: {shorten(account)}</p>
        ) : (
          <button className="btn btn-primary" onClick={onConnect}>
            Connect Wallet
          </button>
        )}
      </div>
    </section>
  );
}

export default WalletCard;
