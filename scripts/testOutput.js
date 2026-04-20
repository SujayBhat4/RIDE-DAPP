const { ethers } = require("hardhat");

async function main() {
  const RideSharing = await ethers.getContractFactory("RideSharing");
  const rideSharing = await RideSharing.deploy();
  await rideSharing.waitForDeployment();

  const [rider] = await ethers.getSigners();
  await rideSharing.connect(rider).requestRide({ value: ethers.parseEther("0.1") });

  const rides = await rideSharing.getAllRides();
  console.log("Rides array:", JSON.stringify(rides, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value, 2));

  // let's simulate available rides
  const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
  for (const ride of rides) {
      console.log("ride.status =", ride.status, "type:", typeof ride.status);
      console.log("ride.driver =", ride.driver, "ZERO_ADDRESS?", ride.driver === ZERO_ADDRESS);
  }
}

main().catch(console.error);
