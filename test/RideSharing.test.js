const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("RideSharing", function () {
  async function deployRideSharingFixture() {
    const [rider, driver] = await ethers.getSigners();
    const RideSharing = await ethers.getContractFactory("RideSharing");
    const rideSharing = await RideSharing.deploy();
    await rideSharing.waitForDeployment();

    return { rideSharing, rider, driver };
  }

  it("handles request -> accept -> complete flow and transfers fare to driver", async function () {
    const { rideSharing, rider, driver } = await deployRideSharingFixture();
    const fare = ethers.parseEther("1");

    await rideSharing.connect(rider).requestRide({ value: fare });

    let ride = await rideSharing.rides(0);
    expect(ride.rideId).to.equal(0n);
    expect(ride.rider).to.equal(rider.address);
    expect(ride.driver).to.equal(ethers.ZeroAddress);
    expect(ride.fare).to.equal(fare);
    expect(ride.status).to.equal(0n); // Requested

    await rideSharing.connect(driver).acceptRide(0);

    ride = await rideSharing.rides(0);
    expect(ride.driver).to.equal(driver.address);
    expect(ride.status).to.equal(1n); // Accepted

    await expect(rideSharing.connect(rider).completeRide(0)).to.be.revertedWith("Only driver can complete");

    const driverBalanceBefore = await ethers.provider.getBalance(driver.address);

    await rideSharing.connect(driver).completeRide(0);

    const driverBalanceAfter = await ethers.provider.getBalance(driver.address);
    expect(driverBalanceAfter).to.be.greaterThan(driverBalanceBefore);

    ride = await rideSharing.rides(0);
    expect(ride.status).to.equal(2n); // Completed
  });
});
