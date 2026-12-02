
const REGISTRY_URL = process.env.REGISTRY_URL || "http://localhost:8080";
const SERVICE_NAME = process.env.SERVICE_NAME || "inventory-service";
const SERVICE_ADDRESS =
  process.env.SERVICE_ADDRESS || "http://localhost:8083";

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function registerService() {
  while (true) {
    try {
      console.log("Trying to register Inventory with API Gateway...");

      const response = await fetch(
        `${REGISTRY_URL}/registry/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: SERVICE_NAME,
            address: SERVICE_ADDRESS
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Registry returned HTTP ${response.status}`);
      }

      const result = await response.json();

      console.log("Inventory registered successfully:", result);

      return true;

    } catch (error) {
      console.error(
        "Registration failed. Retrying in 5 seconds:",
        error.message
      );

      await delay(5000);
    }
  }
}

module.exports = { registerService };
