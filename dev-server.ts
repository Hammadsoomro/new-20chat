import "dotenv/config";
import { createServer } from "./server";

const { httpServer } = createServer();
const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`🚀 Dev server running on port ${PORT}`);
});
