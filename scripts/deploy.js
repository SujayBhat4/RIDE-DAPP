const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const RideSharing = await hre.ethers.getContractFactory("RideSharing");
  const rideSharing = await RideSharing.deploy();
  await rideSharing.waitForDeployment();

  const deployedAddress = await rideSharing.getAddress();
  console.log(`RideSharing deployed to: ${deployedAddress}`);

  // Keep frontend ABI and address in sync after each deploy.
  const frontendSrcDir = path.join(__dirname, "..", "frontend", "src");

  if (fs.existsSync(frontendSrcDir)) {
    const artifact = await hre.artifacts.readArtifact("RideSharing");

    fs.writeFileSync(
      path.join(frontendSrcDir, "RideSharingABI.json"),
      JSON.stringify(artifact.abi, null, 2)
    );

    fs.writeFileSync(
      path.join(frontendSrcDir, "contract-address.json"),
      JSON.stringify({ RideSharing: deployedAddress }, null, 2)
    );

    console.log("Frontend ABI + address updated.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
