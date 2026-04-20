const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("RideSharing Cancel", function () {
  it("allows rider to cancel a requested ride", async function () {
    const [rider] = await ethers.getSigners();
    const RideSharing = await ethers.getContractFactory("RideSharing");
    const rideSharing = await RideSharing.deploy();
    await rideSharing.waitForDeployment();

    const fare = ethers.parseEther("1");
    // Request
    await rideSharing.connect(rider).requestRide({ value: fare });
    // Cancel
    await rideSharing.connect(rider).cancelRide(0);

    const ride = await rideSharing.rides(0);
    expect(ride.status).to.equal(3n); // Cancelled
  });
});
